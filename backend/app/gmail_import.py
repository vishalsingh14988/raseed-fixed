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
from datetime import datetime

import httpx
from fastapi import APIRouter, HTTPException, Request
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
                credentials=get_gmail_credentials(email),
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
    ever creating duplicates. Owners are scanned one at a time; a
    failure for one owner (e.g. an expired connection) is recorded
    in that owner's entry and never stops the others. Owners with
    a scan already running (e.g. a manual Sync in progress) are
    reported as "already_running" and left alone. Progress is
    recorded in the same job store as manual scans, so a user who
    has the app open sees the auto-scan's progress and results in
    the usual Gmail card.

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
        _gmail_scan_worker,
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

    results = []
    totals = {
        "owners": len(owners),
        "scanned": 0,
        "imported": 0,
        "skipped": 0,
        "failed": 0,
    }
    for email in owners:
        snapshot = _gmail_job_snapshot(email)
        if snapshot["state"] == "running":
            results.append({
                "email": email,
                "status": "already_running",
                "scanned": snapshot["checked"],
                "imported": snapshot["imported"],
                "skipped": snapshot["skipped"],
                "errors": snapshot["errors"],
            })
            continue
        # Same job-store bookkeeping the manual Sync endpoint does,
        # then the worker runs the scan synchronously in this
        # request and records the outcome (it catches its own
        # errors, so one owner can never break the loop).
        _gmail_job_update(
            email,
            state="running", checked=0, imported=0, skipped=0,
            more_remaining=False, note="", detail="", status_code=0,
            errors=[],
            started_at=datetime.utcnow().isoformat(timespec="seconds"),
            finished_at="",
        )
        _gmail_scan_worker(email)
        snap = _gmail_job_snapshot(email)
        entry = {
            "email": email,
            "status": snap["state"],
            "scanned": snap["checked"],
            "imported": snap["imported"],
            "skipped": snap["skipped"],
            "errors": snap["errors"],
        }
        if snap["state"] == "error":
            entry["detail"] = snap["detail"]
            totals["failed"] += 1
        totals["scanned"] += snap["checked"]
        totals["imported"] += snap["imported"]
        totals["skipped"] += snap["skipped"]
        results.append(entry)

    return {**totals, "results": results}
