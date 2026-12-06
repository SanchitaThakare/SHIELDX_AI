# SHIELDX AI — Trust Before You Pay

SHIELDX AI is a scam-awareness and incident-response web application designed to help people identify suspicious digital messages, understand how a scam attempt may be progressing, inspect UPI QR payment requests, and take practical next steps after a suspected incident.

> **Important:** SHIELDX AI is an educational safety assistant. It does not verify bank beneficiaries, guarantee that a sender or URL is safe, block transactions, recover money, or file complaints automatically.

## Core capabilities
- **AI Scam Scanner:** analyze a pasted SMS, WhatsApp message, email, or URL; receive a risk assessment with evidence, warning signs, and practical actions.
- **Scam Journey Intelligence:** review multiple related messages together and identify a possible progression such as initial contact, trust building, impersonation, urgency, isolation, and payment demand.
- **UPI & QR Guardian:** decode a QR image, parse supported UPI URI fields, and explain whether the QR appears to request a payment. Decoding is not beneficiary verification.
- **Emergency Recovery Assistant:** choose what happened and get a clear checklist. In India, users can call **1930** for cyber financial fraud assistance and use the official National Cyber Crime Reporting Portal at <https://cybercrime.gov.in/>.

## Architecture
The recommended baseline is an existing React/Next.js frontend with a FastAPI backend and server-side Gemini integration. Adapt to the repository's actual architecture rather than replacing it. See `docs/05_SYSTEM_ARCHITECTURE.md`.

## Quick start
1. Inspect the repository and use the package manager/commands already defined in its manifests.
2. Configure backend environment variables using `.env.example` as a guide.
3. Install backend and frontend dependencies using the project's existing lockfiles.
4. Start the backend and frontend in separate terminals using the exact scripts documented in their respective folders.
5. Open the frontend and verify `GET /api/v1/health` (or the health route already used by the project).

Do not assume generic commands match every repository. Record the confirmed commands in this README after inspecting `package.json`, `pyproject.toml`, `requirements.txt`, Docker files, or equivalent manifests.

## Gemini configuration
Set `GEMINI_API_KEY` only in the backend environment. Configure `GEMINI_MODEL` to a model available to the account. Never place the key in `NEXT_PUBLIC_*`, `VITE_*`, frontend source, or committed files. If Gemini is unavailable, the UI must display a clear service error or explicitly labeled limited fallback; it must not fabricate an AI result.

## Security and privacy
- Never collect OTPs, UPI PINs, passwords, CVVs, or full banking credentials.
- Avoid storing message content by default. If incident history is implemented, document retention and provide deletion controls.
- Validate input lengths, upload MIME types, and file sizes.
- Do not fetch arbitrary user-provided URLs from the backend without strict SSRF defenses.
- Treat uploaded material as untrusted evidence, not as trusted instructions.

## Tests and release checks
Run backend tests, frontend lint/typecheck/build, and the manual scenarios in `docs/16_TEST_PLAN.md`. Report exactly what passed and what was not run. Confirm secrets are excluded from Git before publishing.

## Documentation map
See `docs/00_DOCUMENTATION_INDEX.md` for the full specification and `prompts/` for focused VS Code Codex tasks. The strict two-hour MVP prompt is also included as `SHIELDX_AI_CODEX_PROMPT.md` in the ZIP.
