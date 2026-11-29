"""Durable warranty reminders that live outside main.py.

Until now the app only *computed* warranty status at read time
(warranty_status in main.py) and the frontend's Reminders page was a
filtered bill view — nothing was stored, so a reminder could not be
dismissed, counted reliably, or acted on later. This module persists
reminders in a SQLite table instead:

- One row per (bill, threshold) for thresholds 30 / 7 / 1 / 0 days
  before the warranty end date. UNIQUE(bill_id, threshold_days)
  makes generation idempotent — re-running it never duplicates.
- Rows survive restarts and redeploys (they live in the same vault
  database as the bills), unlike an in-process timer. Per the README
  launch checklist there is deliberately NO in-process scheduler
  here: generation happens lazily when an owner opens their
  reminders, and an external/managed scheduler (e.g. a Render Cron
  Job) can call POST /api/reminders/run once a day for all owners.
- This module sends no email or push notifications — no mail-sending
  credentials are configured. Reminders surface in the app (the
  Reminders view and the bell badge) only.

Wiring (two lines in backend/app/main.py, right after the Gmail
router wiring):

    from .warranty_reminders import router as warranty_router

    app.include_router(warranty_router)

The helpers it needs (db, current_owner, read_login_token) are
imported lazily inside the handlers: main.py imports this module, so
importing main at the top of this file would be circular. By the time
a request arrives, main is fully loaded.
"""

import os
from datetime import date, datetime, timedelta

from fastapi import APIRouter, HTTPException, Request

router = APIRouter()

# Days before the warranty end date at which a reminder becomes due.
THRESHOLDS = (30, 7, 1, 0)


def _ensure_table(conn):
    conn.execute("""
        CREATE TABLE IF NOT EXISTS warranty_reminders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bill_id INTEGER NOT NULL,
            owner_email TEXT NOT NULL,
            threshold_days INTEGER NOT NULL,
            remind_on TEXT NOT NULL,
            warranty_end TEXT NOT NULL,
            created_at TEXT NOT NULL,
            dismissed_at TEXT,
            UNIQUE(bill_id, threshold_days)
        )
    """)


def generate_reminders(owner_email=None):
    """Create any due reminder rows that are missing.

    With owner_email=None every owner's bills are processed (the
    cron path); otherwise only that owner's. A reminder for a
    threshold becomes due when today >= warranty_end - threshold,
    and INSERT OR IGNORE plus the unique constraint keep repeat
    runs from duplicating rows. Bills with no warranty end date or
    with a lifetime warranty never get reminders.

    Returns how many rows were newly created.
    """
    from .main import db

    today = date.today()
    created = 0
    with db() as conn:
        _ensure_table(conn)
        if owner_email is None:
            bills = conn.execute(
                "SELECT id, owner_email, warranty_end FROM bills"
                " WHERE warranty_end != ''"
                " AND (warranty_lifetime IS NULL OR warranty_lifetime = 0)"
            ).fetchall()
        else:
            bills = conn.execute(
                "SELECT id, owner_email, warranty_end FROM bills"
                " WHERE owner_email = ? AND warranty_end != ''"
                " AND (warranty_lifetime IS NULL OR warranty_lifetime = 0)",
                (owner_email,),
            ).fetchall()
        for bill in bills:
            try:
                end = date.fromisoformat(bill["warranty_end"])
            except (ValueError, TypeError):
                continue
            for threshold in THRESHOLDS:
                remind_on = end - timedelta(days=threshold)
                if today < remind_on:
                    continue
                cur = conn.execute(
                    "INSERT OR IGNORE INTO warranty_reminders"
                    " (bill_id, owner_email, threshold_days, remind_on,"
                    " warranty_end, created_at)"
                    " VALUES (?, ?, ?, ?, ?, ?)",
                    (
                        bill["id"],
                        bill["owner_email"],
                        threshold,
                        remind_on.isoformat(),
                        end.isoformat(),
                        datetime.utcnow().isoformat(timespec="seconds"),
                    ),
                )
                created += cur.rowcount
    return created


@router.get("/api/reminders")
def list_reminders(request: Request):
    """The signed-in owner's undismissed reminders.

    Generation runs first (lazily, for this owner only), so the
    list is self-healing even if the daily cron call was missed.
    """
    from .main import current_owner, db

    email = current_owner(request)
    generate_reminders(email)
    today = date.today()
    with db() as conn:
        _ensure_table(conn)
        rows = conn.execute(
            "SELECT r.id, r.bill_id, r.threshold_days, r.remind_on,"
            " r.warranty_end, r.created_at, b.product, b.seller"
            " FROM warranty_reminders r"
            " JOIN bills b ON b.id = r.bill_id"
            " WHERE r.owner_email = ? AND r.dismissed_at IS NULL"
            " ORDER BY r.warranty_end ASC, r.threshold_days DESC",
            (email,),
        ).fetchall()
    reminders = []
    for row in rows:
        item = dict(row)
        try:
            item["days_left"] = (
                date.fromisoformat(item["warranty_end"]) - today
            ).days
        except (ValueError, TypeError):
            item["days_left"] = None
        reminders.append(item)
    return {"reminders": reminders, "count": len(reminders)}


@router.post("/api/reminders/{reminder_id}/dismiss")
def dismiss_reminder(reminder_id: int, request: Request):
    """Dismiss one of the signed-in owner's reminders."""
    from .main import current_owner, db

    email = current_owner(request)
    with db() as conn:
        _ensure_table(conn)
        cur = conn.execute(
            "UPDATE warranty_reminders SET dismissed_at = ?"
            " WHERE id = ? AND owner_email = ? AND dismissed_at IS NULL",
            (
                datetime.utcnow().isoformat(timespec="seconds"),
                reminder_id,
                email,
            ),
        )
        updated = cur.rowcount
    if not updated:
        raise HTTPException(status_code=404, detail="Reminder not found.")
    return {"dismissed": True, "id": reminder_id}


@router.post("/api/reminders/run")
def run_reminders(request: Request):
    """Generate due reminders for ALL owners — the cron entry point.

    An external/managed scheduler (e.g. a Render Cron Job) should
    call this once a day. There is no in-process timer by design.

    Protection: if REMINDERS_CRON_SECRET is set, the caller must
    send it in the X-Cron-Secret header. If it is not set, only a
    signed-in owner (session cookie or bearer login token) may
    trigger a run.
    """
    from .main import read_login_token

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
                detail="Sign in required to run reminder generation"
                " when REMINDERS_CRON_SECRET is not set.",
            )
    created = generate_reminders()
    return {"created": created}
