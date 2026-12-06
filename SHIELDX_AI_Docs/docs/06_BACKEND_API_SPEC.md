# Backend API Specification

Adapt paths to the existing API conventions. Suggested versioned paths:

## `GET /api/v1/health`
Response: `{"status":"ok","service":"shieldx-api"}`. Do not include secrets, environment dumps, or raw provider errors.

## `POST /api/v1/scam/analyze`
Request:
```json
{"content":"Your account is blocked. Click this link...","content_type":"message"}
```
Allowed `content_type`: `message`, `email`, `url`. Set a server-side maximum length. Response fields:
```json
{
  "category":"phishing",
  "risk_level":"high",
  "risk_score":85,
  "summary":"The message uses account-threat language and urges link interaction.",
  "warning_signs":[{"evidence":"account is blocked","reason":"Creates fear and urgency."}],
  "manipulation_tactics":["urgency","impersonation"],
  "recommended_actions":["Do not open the link.","Verify through the official app or a known contact channel."],
  "verification_limitations":["The sender and destination were not independently verified."]
}
```
Risk score is optional if scoring is not consistently implemented. Enforce allowed enums and list limits.

## `POST /api/v1/journey/analyze`
Request:
```json
{"messages":[{"id":"m1","content":"...","label":"First message"},{"id":"m2","content":"...","label":"Follow-up"}]}
```
Require a reasonable message count (e.g. 2–10) and per-message length cap. Response should contain overall assessment, possible links with evidence, ordered stages, and limitations. Do not infer real timestamps; return user-supplied labels only.

## `POST /api/v1/upi/analyze`
Multipart form field `file`. Validate size and actual file content. Response includes `decoded`, `payload_type`, parsed UPI fields if applicable, `payment_direction_explanation`, `warnings`, and `limitations`. For text payloads that are not UPI, return a clear unsupported/unknown result rather than guessing.

## `POST /api/v1/emergency/assess`
Request:
```json
{"incident_type":"money_transferred"}
```
Allowed scenario keys are defined in `12_EMERGENCY_RECOVERY.md`. Response returns ordered actions, official resources, and a non-guarantee disclaimer. This route can be deterministic without Gemini.

## API conventions
- Use appropriate HTTP status codes and a consistent error body: `{"error":{"code":"VALIDATION_ERROR","message":"...","request_id":"..."}}`.
- Never return raw stack traces or provider secrets.
- CORS must be restricted to known frontend origins in production.
- Add rate limiting where feasible, especially to Gemini-backed routes.
- Do not fetch a submitted URL by default. Analyze its text only unless a separate safe reputation service is intentionally integrated.
