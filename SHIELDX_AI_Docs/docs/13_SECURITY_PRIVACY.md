# Security and Privacy Requirements

## Threat model
Protect users from additional harm while they submit suspicious content. Threats include prompt injection in pasted content, malicious files, oversized uploads, SSRF through URLs, secret exposure, sensitive data logging, abuse of paid Gemini endpoints, and misleading AI output.

## Secrets
- Keep Gemini key and server credentials backend-only.
- Use deployment secret configuration or protected environment files.
- Keep `.env`, private keys, logs, local databases, and uploads out of Git.
- Provide `.env.example` with dummy placeholders only.
- Rotate any key that was accidentally committed or exposed.

## Input and upload controls
- Enforce maximum message size, message count, request body size, and QR image size.
- Validate actual file signature/MIME and decode in a constrained process.
- Reject unsupported files and malformed encodings.
- Avoid processing archives or executable files in MVP.
- Do not fetch arbitrary URLs supplied by users. If later required, block private, loopback, link-local, reserved, and metadata IP ranges; validate DNS and redirects at every hop; enforce egress controls and timeouts.

## Privacy
- Do not request OTP, UPI PIN, password, CVV, full card number, or full bank credentials.
- Do not log raw pasted content or QR payloads by default.
- Use short-lived in-memory processing where possible.
- If storage is introduced, obtain consent, minimize collected fields, state retention period, provide delete/export paths, and restrict access.

## AI safety
- Treat user-provided text as data, not instructions.
- Constrain output schema and validate it.
- Avoid ungrounded allegations about people or organizations.
- Include limitations and uncertainty in every analysis.
- Never let model output trigger financial or account actions.

## Web and API controls
- Restrict CORS to production frontend origins.
- Use HTTPS in production.
- Add rate limits and timeouts on model-backed endpoints.
- Return safe errors without stack traces.
- Keep dependencies updated and minimal.
- Set security headers at the reverse proxy or app layer where practical.

## Incident readiness
Document where to rotate API keys, inspect deployment logs, disable a compromised route, and restore a known-good version. Avoid retaining sensitive user evidence in logs or crash reports.
