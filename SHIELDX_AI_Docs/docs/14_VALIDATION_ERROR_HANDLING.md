# Validation and Error Handling

## Validation layers
Validate at both the frontend and backend. Frontend checks improve usability; backend validation is authoritative.

### Scanner
- Reject empty/whitespace-only content.
- Apply explicit character limit.
- Allow only supported content types.
- Warn users not to include authentication secrets.

### Journey
- Require 2–10 messages (adjust to tested capacity).
- Validate each item and total combined length.
- Require unique IDs and stable order.
- Reject unsupported date formats; preserve provided dates as user-entered metadata.

### QR upload
- Enforce image size cap.
- Validate actual image format and decode safely.
- Handle “no QR”, multiple QR, malformed URI, and non-UPI payload distinctly.

## Error contract
Use a consistent shape such as:
```json
{"error":{"code":"MODEL_UNAVAILABLE","message":"Scam analysis is temporarily unavailable. Please try again later.","request_id":"optional-id"}}
```
Suggested codes: `VALIDATION_ERROR`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE`, `QR_NOT_FOUND`, `MODEL_UNAVAILABLE`, `MODEL_TIMEOUT`, `MODEL_OUTPUT_INVALID`, `RATE_LIMITED`, `INTERNAL_ERROR`.

## HTTP mapping
- 400/422: invalid input.
- 413: payload too large.
- 415: unsupported media type.
- 429: rate limit.
- 502/503: provider or upstream unavailable.
- 504: provider timeout.
- 500: unexpected internal failure, with a generic client message.

## Retry policy
Only retry transient provider failures, at most once for a short MVP. Do not retry validation errors. Avoid long cascades or duplicate billing. Never hide repeated failures behind a generated mock result.
