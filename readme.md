# SHIELDX AI — Trust Before You Pay

SHIELDX AI is a focused scam awareness and response MVP for India. It helps a person review suspicious text, examine a possible progression across related messages, inspect a payment QR, and choose practical next steps after an incident. It cannot authenticate a sender, URL, payee, or transaction.

## What works

- **AI Scam Scanner:** sends pasted message, email, URL, or reviewed screenshot text to server-side Gemini for a structured, evidence-based assessment. Screenshot OCR is deterministic and fills an editable text box before AI analysis. The backend never fetches a submitted URL, and rejects unsupported AI evidence snippets.
- **Scam Journey:** reviews 2–10 user-ordered messages with stable IDs and returns only evidence-linked stages; it does not infer real timestamps or sender identities. Messages can be reordered before analysis.
- **UPI & QR Guardian:** decodes one uploaded QR image and parses `upi://pay` fields (`pa`, `pn`, `am`, `cu`, `tn`, `tr`). Decoded fields do not verify a beneficiary.
- **Emergency Help:** deterministic checklists for money transferred, credentials shared, link clicked, app installed, remote access, personal information shared, and uncertainty. Includes India's 1930 helpline and [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/).

The React frontend calls FastAPI. Gemini runs only in the backend. QR decoding uses ZXing with an OpenCV fallback, and screenshot OCR uses RapidOCR. Scan and journey summaries can be downloaded as JSON on the user's device. No database or server-side user-content retention is implemented. Optional local scan history is saved only after a user clicks Save and contains category, risk, and time, never message text; the UI includes a clear button.

## Local setup (PowerShell)

Backend, terminal 1:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
# Edit backend/.env and set a real GEMINI_API_KEY; keep it private.
python -m uvicorn app.main:app --reload --no-access-log --port 8000 --env-file .env
```

Frontend, terminal 2:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`. The local frontend uses `VITE_API_BASE_URL=http://localhost:8000`. Set `FRONTEND_ORIGINS` in the backend to the exact allowed browser origin(s). `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`, which was confirmed available with the configured key during implementation. If no key is configured, scan and journey endpoints return a clear 503 error; QR and emergency continue to work.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/v1/health` | Health status |
| POST | `/api/v1/scam/analyze` | Gemini analysis of text |
| POST | `/api/v1/scam/extract-text` | Screenshot OCR into editable text |
| POST | `/api/v1/journey/analyze` | Gemini analysis of 2–10 messages |
| POST | `/api/v1/upi/analyze` | Multipart QR image upload (`file`) |
| POST | `/api/v1/emergency/assess` | Deterministic incident checklist |

Open `http://localhost:8000/docs` for request and response schemas.

## Tests and build

```powershell
cd backend
python -m pytest -q
cd ..\frontend
npm run lint
npm run typecheck
npm run build
npm run test:smoke
```

The backend tests cover health, validation, provider configuration and error paths, evidence grounding, journey references, QR decoding and rejection cases, UPI parsing, screenshot OCR, and all emergency scenarios. At the latest local check, `python -m pytest -q` passed 18 tests, and frontend lint, typecheck, build, and browser smoke passed. The browser smoke needs Chrome at its standard Windows path (or `CHROME_PATH`) and a running Vite server; it uses synthetic API responses to test controls and mobile layout. After configuring the key and switching to `gemini-3.5-flash-lite`, real Gemini scanner and journey requests returned validated HTTP 200 responses. Public HTTPS smoke checks returned 200 for frontend assets, health, emergency, screenshot OCR, scanner, journey, and QR after the OCR deployment.

## VPS deployment

The current VPS deployment is live at <https://sanchita.zaikly.tech/>. Ubuntu 24.04 already had Nginx and other sites, but no Docker. SHIELDX uses only `/opt/shieldx-ai`, a dedicated `shieldx` service account, `shieldx-api.service` on `127.0.0.1:18081`, and a separate exact-name Nginx site at `/etc/nginx/sites-available/shieldx-ai`. The existing `zaikly.tech` wildcard certificate covers this subdomain. Existing site files were not edited. The backend secret is in `/opt/shieldx-ai/backend/.env`, readable only by root and the service group; it is excluded from Git and deployment archives.

Deployment templates are in [`deploy/shieldx-api.service`](deploy/shieldx-api.service) and [`deploy/shieldx-nginx.conf`](deploy/shieldx-nginx.conf). To update the deployed app, build the frontend with `npm ci && npm run build`, transfer a sanitized archive of backend source, manifests, templates, and `frontend/dist` to the dedicated directory, then on the server run:

```bash
/opt/shieldx-ai/backend/.venv/bin/python -m pip install -r /opt/shieldx-ai/backend/requirements.txt
systemctl restart shieldx-api
nginx -t && systemctl reload nginx
curl -fsS http://127.0.0.1:18081/api/v1/health
curl -fsS https://sanchita.zaikly.tech/api/v1/health
```

Keep a copy of the previous release archive for rollback, then restore only `/opt/shieldx-ai` release files and restart `shieldx-api`. Do not replace `backend/.env` during an update. The Nginx site limits Gemini and OCR requests per client IP and returns 429 on excess; normal routes have their own input limits. Password SSH was disabled after a dedicated deployment key was installed. Compose files remain available for a separate Docker host but were not built or used on this VPS.

## Demo

1. Open **Scam Scanner**, paste a suspicious message, and submit with a configured Gemini key.
2. Open **Scam Journey**, add 2 or more related messages, and inspect each stage's message IDs and evidence.
3. Upload a QR image containing `upi://pay?...` in **UPI & QR Guardian** and inspect encoded fields.
4. Choose **Money transferred** in **Emergency Help** to see immediate actions and official resources.

## Safety and limits

Do not enter OTPs, UPI PINs, passwords, CVVs, or full bank credentials. The app does not fetch user URLs, retain submitted content on the server, file complaints, freeze accounts, or guarantee recovery. Gemini can make mistakes; its output is validated for structure and exact evidence snippets, but it is not an authoritative fraud verdict. OCR can misread screenshots, so users must review extracted text. Downloaded reports include submitted content and must be handled privately. Optional browser history contains only category, risk, and time. No authentication is included. The backend limits input lengths, image size, and image dimensions; the production proxy also limits request size and model-backed request rate.
