# MVP Scope and Priorities

## Strict MVP: build the smallest credible end-to-end product

### P0 — required
- Repository audit and preserve existing working code.
- Backend health check.
- Real backend-to-Gemini scanner path with validated output.
- Message journey analysis for a small list of related messages.
- Actual QR image decoding and UPI URI parsing (or a clear unsupported-format error).
- Emergency checklist driven by deterministic scenario selection.
- Responsive frontend connected to the real routes.
- README, `.env.example`, build/test checks, and deployment instructions.

### P1 — only when P0 is stable
- Screenshot OCR, if the repository already has it or integration is genuinely quick.
- Downloadable incident summary that contains user-provided evidence and the model's limitations.
- Small scan history stored locally, only with clear consent and no secrets.

### Explicitly defer
Authentication, multi-tenant accounts, dashboards with fabricated statistics, admin panels, graph databases, background crawling, domain reputation scraping, browser extension, mobile application, voice assistant, payments, and automated reporting.

## Priority order for a two-hour build
1. Audit and run both applications.
2. Fix Gemini server configuration and scanner route.
3. Connect scanner UI end to end.
4. Add journey as a thin wrapper around the same validated analysis service.
5. Add deterministic QR parsing and emergency checklist.
6. Run build/tests and write concise docs.
7. Deploy only if the app is stable and credentials/infrastructure are available.

## Scope decision rule
When a feature threatens the deadline, keep a truthful, working narrow path rather than a broad fake UI. A feature that only has a button or static result is not complete.
