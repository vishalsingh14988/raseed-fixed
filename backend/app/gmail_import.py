"""Gmail connection endpoints that live outside main.py.

main.py already contains the Gmail OAuth flow, the gmail_connections
token store and the Gmail bill scanner. This module adds the pieces
that sit around that scanner - disconnect, and the scheduled
auto-scan that makes import automatic - as a small router so they
can be reviewed on their own.

Wiring (two lines in backend/app/main.py, right after the app and its
middleware are created):

    from .gmail_import import router as gmail_router

    app.include_router(gmail_router)

The helpers it needs (db, current_owner, get_gmail_credentials) are
imported lazily inside the handler: main.py imports this module, so
importing main at the top of this file would be circular. By the time
a request arrives, main is fully loaded.
"""

import os
import threading
from datetime import datetime, timedelta

import httpx
import httplib2
from fastapi import APIRouter, HTTPException, Request
from google_auth_httplib2 import AuthorizedHttp
from googleapiclient.discovery import build

router = APIRouter()


@router.post("/api/gmail/disconnect")
def gmail_disconnect(request: Request):
    """Disconnect Gmail for the signed-in user.

    Deletes the stored OAuth tokens (so the refresh token can no
    longer be used), stops any Gmail push watch and revokes the
    grant at Google on a best-effort basis. Bills already imported
    stay in the vault; only the connection is removed.
    """
    from .main import current_owner, db, get_gmail_credentials

    email = current_owner(request)
    if email == "local-demo":
        return {"connected": False, "email": None, "disconnected": False}

    with db() as conn:
        row = conn.execute(
            "SELECT * FROM gmail_connections WHERE email = ?",
            (email,),
        ).fetchone()
        if not row:
            return {"connected": False, "email": email, "disconnected": False}

        # Stop push notifications while the credentials still work.
        try:
            service = build(
                "gmail", "v1",
                http=AuthorizedHttp(
                    get_gmail_credentials(email),
                    http=httplib2.Http(timeout=30),
                ),
                cache_discovery=False,
            )
            service.users().stop(userId="me").execute()
        except Exception:
            pass

        conn.execute(
            "DELETE FROM gmail_connections WHERE email = ?",
            (email,),
        )

    # Best effort: revoke the token at Google as well, so the grant
    # disappears from the user's Google account permissions page.
    token = row["refresh_token"] or row["access_token"]
    if token:
        try:
            httpx.post(
                "https://oauth2.googleapis.com/revoke",
                data={"token": token},
                timeout=10,
            )
        except Exception:
            pass

    return {"connected": False, "email": email, "disconnected": True}


# A scan still marked "running" after this long is assumed wedged
# (before this fix, one hung HTTP call could block a scan forever,
# and the stuck flag then made every later auto-scan skip that
# owner) and is re-queued instead of skipped forever.
STALE_RUNNING_AFTER = timedelta(minutes=30)


def _scan_is_stale(snapshot):
    try:
        started_at = datetime.fromisoformat(snapshot.get("started_at") or "")
    except ValueError:
        return True
    return datetime.utcnow() - started_at > STALE_RUNNING_AFTER


def _auto_scan_runner(emails):
    """Background thread: scan the queued owners one at a time.

    The endpoint already marked each owner "running" before
    queueing; _gmail_scan_worker records done/error and always
    clears that state, and one owner's failure never stops the
    rest of the queue.
    """
    from .main import _gmail_job_update, _gmail_scan_worker

    for email in emails:
        print(
            f"GMAIL AUTO-SCAN queued scan starting owner={email}",
            flush=True,
        )
        try:
            _gmail_scan_worker(email)
        except Exception as exc:
            # The worker records its own errors; this is only a
            # last-resort guard so the queue keeps moving and the
            # owner is not left marked "running".
            print(
                f"GMAIL AUTO-SCAN owner={email} runner error: "
                f"{type(exc).__name__}: {str(exc)[:160]}",
                flush=True,
            )
            _gmail_job_update(
                email,
                state="error",
                detail=f"Gmail scan failed: {str(exc)[:200]}",
                status_code=500,
                finished_at=datetime.utcnow().isoformat(
                    timespec="seconds"),
            )
    print("GMAIL AUTO-SCAN queue drained", flush=True)


@router.post("/api/gmail/auto-scan")
def gmail_auto_scan(request: Request):
    """Scan EVERY connected owner's Gmail — the automatic-import
    entry point for an external scheduler.

    Until now a scan only ran when a signed-in user pressed
    Sync / Import Gmail. This endpoint lets a scheduler (the
    GitHub Actions workflow .github/workflows/gmail-autoscan.yml,
    every 15 minutes) run the very same scan for everyone who has
    connected Gmail, so a bill email lands in the vault on its own.

    Nothing about *what* gets imported changes: each owner goes
    through main.py's existing scan worker (_gmail_scan_worker,
    the same body the manual Sync button starts), with its usual
    search window, evidence rules and per-scan caps, and the
    (owner_email, source_key) unique index keeps repeat runs from
    ever creating duplicates.

    The scans run in a background thread and this endpoint
    returns within seconds with who was queued. It used to run
    every owner's full scan synchronously inside the HTTP
    request; on a real inbox that held the request open for many
    minutes until the scheduler/proxy gave up, so the run was
    recorded as failed and (worse) the order-email searches at
    the end of the plan were never reached. Owners are scanned
    one at a time in the background; a failure for one owner
    (e.g. an expired connection) is recorded in the job store
    and the logs and never stops the others. Owners with a scan
    already running (e.g. a manual Sync in progress) are
    reported as "already_running" and left alone - unless that
    scan has been "running" implausibly long, in which case it
    is treated as wedged and re-queued. Progress is recorded in
    the same job store as manual scans, so a user who has the
    app open sees the auto-scan's progress and results in the
    usual Gmail card.

    Protection deliberately REUSES the reminders cron secret: if
    REMINDERS_CRON_SECRET is set, the caller must send it in the
    X-Cron-Secret header — the same value already configured on
    Render and as a GitHub Actions secret for the daily reminders
    workflow, so automatic import needs no new secret anywhere.
    If it is not set, only a signed-in owner (session cookie or
    bearer login token) may trigger a run — the same rule as
    POST /api/reminders/run.
    """
    from .main import (
        _gmail_job_snapshot,
        _gmail_job_update,
        db,
        read_login_token,
    )

    secret = os.getenv("REMINDERS_CRON_SECRET")
    if secret:
        if request.headers.get("x-cron-secret") != secret:
            raise HTTPException(
                status_code=403, detail="Invalid or missing cron secret."
            )
    else:
        auth = request.headers.get("authorization") or ""
        token_email = (
            read_login_token(auth[7:].strip())
            if auth.lower().startswith("bearer ")
            else None
        )
        if not token_email and not request.session.get("owner_email"):
            raise HTTPException(
                status_code=401,
                detail="Sign in required to run automatic Gmail scans"
                " when REMINDERS_CRON_SECRET is not set.",
            )

    with db() as conn:
        rows = conn.execute(
            "SELECT email FROM gmail_connections ORDER BY email"
        ).fetchall()
    owners = [row["email"] for row in rows]

    queued = []
    skipped_running = []
    results = []
    for email in owners:
        snapshot = _gmail_job_snapshot(email)
        if snapshot["state"] == "running" and not _scan_is_stale(snapshot):
            skipped_running.append(email)
            results.append({
                "email": email,
                "status": "already_running",
                "scanned": snapshot["checked"],
                "imported": snapshot["imported"],
                "skipped": snapshot["skipped"],
                "errors": snapshot["errors"],
            })
            continue
        if snapshot["state"] == "running":
            print(
                f"GMAIL AUTO-SCAN owner={email} scan wedged in "
                f"'running' since {snapshot['started_at']}; "
                "re-queueing",
                flush=True,
            )
        # Same job-store bookkeeping the manual Sync endpoint
        # does, marked BEFORE queueing so a second trigger (or a
        # manual Sync) sees the owner as busy and cannot start a
        # duplicate scan. The background runner does the work;
        # this request returns at once.
        _gmail_job_update(
            email,
            state="running", checked=0, imported=0, skipped=0,
            more_remaining=False, note="", detail="", status_code=0,
            errors=[],
            started_at=datetime.utcnow().isoformat(timespec="seconds"),
            finished_at="",
        )
        queued.append(email)
        results.append({
            "email": email,
            "status": "queued",
            "scanned": 0,
            "imported": 0,
            "skipped": 0,
            "errors": [],
        })

    if queued:
        try:
            threading.Thread(
                target=_auto_scan_runner, args=(queued,), daemon=True,
            ).start()
        except Exception as exc:
            # Never leave owners marked "running" with no scan
            # actually behind the flag.
            for email in queued:
                _gmail_job_update(
                    email,
                    state="error",
                    detail=f"Could not start Gmail scan: {str(exc)[:160]}",
                    status_code=500,
                    finished_at=datetime.utcnow().isoformat(
                        timespec="seconds"),
                )
            raise HTTPException(
                status_code=500,
                detail="Could not start automatic Gmail scan.",
            ) from exc

    print(
        f"GMAIL AUTO-SCAN trigger owners={len(owners)} "
        f"queued={len(queued)} "
        f"skipped_running={len(skipped_running)}",
        flush=True,
    )
    return {
        "owners": len(owners),
        "queued": len(queued),
        "skipped_running": len(skipped_running),
        # Kept for response compatibility: the scan now runs in
        # the background, so per-owner counts land in the job
        # store (scan status) and the logs, not in this response.
        "scanned": 0,
        "imported": 0,
        "skipped": len(skipped_running),
        "failed": 0,
        "results": results,
    }
