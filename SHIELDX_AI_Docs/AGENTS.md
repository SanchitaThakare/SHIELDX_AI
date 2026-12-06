# SHIELDX AI — Agent Instructions

## Mission
Build and maintain SHIELDX AI, a practical digital-scam awareness and response assistant. The product helps users inspect suspicious messages, understand connected scam attempts, interpret UPI payment QR codes, and take sensible recovery steps.

## Non-negotiable engineering rules
1. Inspect the existing repository before editing. Preserve working architecture, routes, design patterns, and dependencies wherever possible.
2. Make real integrations. Never show fabricated Gemini analysis, fake scan results, fake verification, or mock success in production paths.
3. Keep Gemini keys and all secrets on the server. Never expose them in browser bundles, logs, source control, or API responses.
4. Use deterministic code for QR decoding, UPI parsing, input validation, and emergency checklists. Use Gemini for language understanding and explanation, not for claims that require authoritative verification.
5. Treat all user input, URLs, screenshots, QR payloads, and uploaded files as untrusted data. Defend against prompt injection and unsafe URL fetching.
6. Do not ask users for UPI PINs, OTPs, passwords, card CVVs, or full banking credentials.
7. Do not claim that a QR code, phone number, account, URL, or person is confirmed fraudulent unless reliable evidence actually establishes that fact. Prefer calibrated language such as “suspicious indicators” or “cannot verify”.
8. Never promise recovery of transferred money, automatic police action, or automatic government complaint filing.
9. Add or update tests for meaningful logic. Run the available test and build commands and report actual results honestly.
10. Keep the MVP focused. Do not add authentication, complex analytics, graph databases, browser extensions, mobile applications, payment execution, or unrelated features unless already required by the repository.

## Product pillars
- Scam Scanner: analyze pasted messages, emails, and URLs; explain signals and safe next actions.
- Scam Journey Intelligence: assess multiple related messages as one possible incident, with evidence-linked stages and clear uncertainty.
- UPI & QR Guardian: decode a QR image, parse a UPI URI, describe what it requests, and warn that scanning is not beneficiary verification.
- Emergency Recovery Assistant: present scenario-specific steps and official reporting channels for India.

## Implementation expectations
- Follow the project's existing conventions and dependency manager.
- Use Pydantic schemas or equivalent validated DTOs at backend boundaries.
- Use typed frontend API models where practical.
- Include loading, empty, success, validation-error, provider-error, and network-error states.
- Keep API base URLs configurable for local and deployed environments.
- Add a health endpoint that reports application health without exposing secrets.
- Keep `.env` out of Git. Maintain a safe `.env.example` with placeholders only.
- Prefer minimal, auditable changes over broad rewrites.

## Definition of done
A feature is done only when its UI calls a real backend route, the route validates input, the service performs its stated work, errors are handled, output is rendered honestly, and tests or manual verification are recorded. Update README and deployment instructions when behavior changes.
