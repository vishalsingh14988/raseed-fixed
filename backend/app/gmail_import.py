"""Gmail connection endpoints that live outside main.py.

main.py already contains the Gmail OAuth flow, the gmail_connections
token store and the Gmail bill scanner. This module adds the one
missing piece - disconnect - as a small router so it can be reviewed
on its own.

Wiring (two lines in backend/app/main.py, right after the app and its
middleware are created):

    from .gmail_import import router as gmail_router

    app.include_router(gmail_router)

The helpers it needs (db, current_owner, get_gmail_credentials) are
imported lazily inside the handler: main.py imports this module, so
importing main at the top of this file would be circular. By the time
a request arrives, main is fully loaded.
"""

import httpx
from fastapi import APIRouter, Request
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
