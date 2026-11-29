# Raseed — runnable starter

A minimal, document-first Raseed prototype with a dashboard inspired by the supplied reference:
- React + Vite frontend
- FastAPI backend
- Cloudinary upload/storage for bill files (credentials stay on the backend)
- SQLite database for extracted bill metadata
- OCR with Tesseract when installed, plus basic text extraction/heuristics
- Search, warranty filters, upload/scan entry point, bill list, and warranty status

## Corrections applied (Oct 2026)
- **Branding:** the product is consistently **Raseed** (browser title and API name were still "BillProof").
- **OCR actually fills bill details:**
  - Fixed a bug where selectable PDF text was never tried when Tesseract was unavailable on the host.
  - The browser now runs OCR on uploaded photos with **tesseract.js** and sends the text to the backend, so extraction works even when the server has no Tesseract.
  - `/api/health` now reports OCR status under `ocr`. The backend code can also use **RapidOCR** as an extra fallback if that package is installed (see the note in `backend/requirements.txt` — it is not installed by default because it adds hundreds of MB).
  - Smarter parsing: labelled totals are preferred, otherwise the largest amount; sellers are also detected from the filename; a helpful filename (e.g. "Flipkart Samsung Earbuds Tax Invoice") yields the product ("Samsung Earbuds") instead of a raw numeric filename.
  - For the server-side Tesseract path, deploy the backend as a **Docker** service (see `render.yaml` at the repo root, using `backend/Dockerfile`). A plain Python Render service does not have Tesseract.
- **Search:** now also matches the original filename, and the list filters instantly in the browser while the server responds.
- **Empty states:** filtered views (Warranty Tracker / Reminders / Active Warranties) no longer say "upload your first receipt" when bills exist — they explain the filter and offer "Show all documents".
- **Dashboard summary:** Total bills, Total spent, Active warranties and Expiring soon cards (calculated from the unfiltered bill list).

## Important product limitations (read this)
- **Cloudinary is genuinely used** for bill file uploads. The backend uploads each file to your Cloudinary account and saves the returned secure URL.
- **Gmail auto-import is implemented.** With Google OAuth credentials configured (see "Automatic Gmail import" below), you connect Gmail from inside the app and invoice emails are imported into the vault. Upload/scan stays available as well.
- **A website cannot silently read SMS from a phone.** SMS import requires an Android app with explicit SMS permission (and Google Play has strict SMS-permission policies). Do not pretend a browser app can do this.
- The included OCR extraction is a prototype, not production-grade warranty understanding. Always let users review/edit extracted details.

## 1. Prerequisites
Install:
- Node.js 20+
- Python 3.10+
- A Cloudinary account
- (Optional but recommended) Tesseract OCR installed on your computer

## 2. Configure Cloudinary
In your Cloudinary dashboard, copy Cloud Name, API Key, and API Secret.

Create `backend/.env` from `backend/.env.example`:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
Never put the API secret in the React `.env` file or commit `.env` to Git.

## 3. Start the backend
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API docs: http://127.0.0.1:8000/docs

If Cloudinary variables are missing, the backend starts, but upload returns a clear configuration error.

## 4. Start the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the local URL Vite prints (usually http://localhost:5173).

## 5. Test it
1. Click **Scan / Upload Bill**.
2. Choose a JPG, PNG, or PDF invoice.
3. The backend uploads it to Cloudinary, attempts text extraction, and saves a record in SQLite.
4. Review the detected fields and correct them if needed.
5. Search by product/seller and use the All Documents / Active Warranties / Expiring Soon / No Warranty filters.

## What is stored where?
- Original file: Cloudinary (`billproof/bills/...`)
- Bill metadata and Cloudinary URL: local SQLite (`backend/billproof.db`) by default, or Postgres when `DATABASE_URL` is set (see *Postgres (optional)* below)
- In production, use PostgreSQL instead of SQLite and set Cloudinary access/security policies intentionally.

## Postgres (optional)

The backend runs on SQLite by default and keeps doing so until `DATABASE_URL` is set — merging Postgres support changes nothing on its own. When `DATABASE_URL` (a `postgres://` or `postgresql://` URL, e.g. from [Neon](https://neon.tech)) is present in the backend environment, the app uses Postgres instead, through a thin compatibility layer in `backend/app/main.py` (psycopg v3). In Postgres mode the SQLite file and its Cloudinary vault backup/restore are bypassed — the database is the vault.

To switch a deployment over:

1. Create a Postgres database (Neon's free tier is fine) and copy its connection string.
2. Copy the existing data across, from a machine that can reach both databases (the SQLite file is restored from the Cloudinary vault backup on backend start, or use a local copy):

   ```bash
   pip install "psycopg[binary]"
   DATABASE_URL=postgresql://... SQLITE_PATH=backend/billproof.db \
       python backend/scripts/migrate_sqlite_to_postgres.py
   ```

   The script creates the schema, copies every table (`users`, `gmail_connections`, `learned_rules`, `bills`, `warranty_reminders`) preserving ids, resets the id sequences, and prints source/target counts. It refuses to copy into non-empty target tables; `--force` truncates them first.
3. Set `DATABASE_URL` on the backend service (Render → `raseed-fixed` → Environment) and redeploy/restart it.
4. Verify: sign in, check the bill list and counts match the old vault, add one bill, and open the Reminders view. To roll back, unset `DATABASE_URL` and restart — the SQLite vault is untouched (but changes made while on Postgres will not be in it).

## Automatic Gmail import

Gmail import is implemented in the backend (`backend/app/main.py`, with the disconnect endpoint in `backend/app/gmail_import.py`) and in the dashboard UI.

How it works:

1. Create a Google Cloud project and enable the Gmail API.
2. Configure the OAuth consent screen and create a **Web application** OAuth client.
3. Add `http://localhost:8000/api/auth/google/callback` as an authorized redirect URI (for a deployed backend, use its `/api/auth/google/callback` URL instead).
4. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URI` in `backend/.env` (see `backend/.env.example`). Never put the client secret in frontend code. If these variables are unset, the Gmail endpoints return a clear "not configured" error, just like a missing Cloudinary configuration.
5. In the app, choose **Connect Gmail** (top bar, or Settings -> Gmail import). Plain sign-in asks only for identity scopes; Gmail access (`gmail.readonly` — the narrowest practical scope) is requested as a separate, optional consent with `access_type=offline`, so Google issues a refresh token. Tokens are stored server-side only, in the `gmail_connections` SQLite table, and are never exposed to the frontend.
6. **Import bills / Sync Gmail** runs a scan: it searches for invoice-like mail (messages with PDF/image attachments matching invoice/receipt/order keywords and known sender patterns, plus order-confirmation emails without attachments), downloads the attachments, and runs each one through the same bill-processing pipeline as a manual upload — Cloudinary storage, text extraction, field parsing, database insert. Progress and counts (checked / imported / skipped) are shown live in the app.
7. Duplicates are prevented with a per-account source key — `gmail:<message id>:<attachment id>` (`gmail:<message id>:body` for attachment-less emails) — stored on each bill, with a unique index on `(owner_email, source_key)`. Re-running a scan skips anything already imported.
8. **Disconnect** (Settings -> Gmail import) deletes the stored tokens and revokes the grant at Google; bills already imported stay in the vault.
9. **Automatic import (no Sync click needed).** A GitHub Actions workflow (`.github/workflows/gmail-autoscan.yml`) calls `POST /api/gmail/auto-scan` every 15 minutes. The endpoint runs the same scan as the Sync button for *every* account in `gmail_connections`, one owner at a time: an expired connection or any other failure for one owner is reported in the response summary and never stops the others, and an owner whose manual scan is already running is skipped as `already_running`. It deliberately reuses the reminders cron secret (see *Warranty reminders*) — the same `REMINDERS_CRON_SECRET` value is sent in the `X-Cron-Secret` header, so no new secret is needed on Render or GitHub. Only users who have connected Gmail are covered, and the dedupe in point 7 means the 15-minute runs never create duplicates; they only pick up mail that arrived since the last run (the scan's search window and criteria are unchanged). Two timing caveats: GitHub can delay scheduled runs by a few minutes under load, and on Render's free tier the first call after an idle period may spend part of the cycle waking the backend, so a bill email can occasionally take a little longer than 15 minutes to appear. While the app is open it also quietly refetches bills and reminders every 5 minutes (visible tab only), so auto-imported bills show up without a manual refresh.

While the OAuth app is unverified, Google limits the Gmail scope to accounts listed as test users in the Google Cloud console — add your account there during development.

## Warranty reminders

Reminders are durable: they are rows in a `warranty_reminders` SQLite table (implemented in `backend/app/warranty_reminders.py`), not something computed on the fly or held in memory, so they survive restarts and can be dismissed.

How they work:

1. For every bill with a warranty end date (lifetime warranties excluded), a reminder becomes due 30, 7, 1 and 0 days before that date. A `UNIQUE(bill_id, threshold_days)` constraint makes generation idempotent — running it again never creates duplicates.
2. Generation runs lazily whenever a signed-in owner calls `GET /api/reminders` (which returns their undismissed reminders with product, seller, warranty end date and days left), and for all owners at once via `POST /api/reminders/run`.
3. There is deliberately **no in-process timer/scheduler**. A managed/external scheduler should call `POST /api/reminders/run` once a day. This repo ships one: `.github/workflows/reminders-cron.yml` runs daily at 03:30 UTC (09:00 IST) and can also be started manually (Actions → Daily warranty reminders → Run workflow). Setup: set `REMINDERS_CRON_SECRET` to the same long random value in **both** places — the Render backend environment and the GitHub repo's Actions secrets (Settings → Secrets and variables → Actions). The workflow sends it in the `X-Cron-Secret` header; while the GitHub secret is missing, the workflow prints a warning and succeeds without calling the endpoint. If `REMINDERS_CRON_SECRET` is unset on the backend, only a signed-in owner can trigger a run. (A Render Cron Job calling the same endpoint works too.)
4. In the app, the Reminders view lists the persisted reminders with a **Dismiss** button per reminder (`POST /api/reminders/{id}/dismiss`), and the bell badge reflects the undismissed due count.
5. Email and push notifications are **not** included yet — no mail-sending credentials are configured. Adding a delivery channel is a future step.

## Automatic SMS import (Android only)
Implement as a separate Android app/module (Kotlin/Flutter/React Native) with explicit permission and a clear opt-in. Filter locally first and only send likely bill/transaction messages to the backend. The web dashboard can display the resulting records, but it cannot read SMS itself.

## Before a real launch
- Add authentication and per-user data isolation.
- Use PostgreSQL and migrations.
- Encrypt Gmail OAuth tokens at rest, and complete Google OAuth verification for the Gmail scope before a public launch.
- Add user review/edit screens for extracted fields.
- Add deduplication, audit logs, retention/deletion controls, and tests.
- Configure Cloudinary folders, upload limits, allowed formats, and access policy.
- Warranty reminders are built (persisted in the database, generated lazily and via a daily external cron call — see *Warranty reminders* above; no in-process timer). Before a real launch, add an email/push delivery channel for them and consider a production-grade scheduler (e.g. Celery/Redis) if the app outgrows the cron call.
- Add HTTPS and production secrets management.
