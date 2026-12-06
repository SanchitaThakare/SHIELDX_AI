# Test Plan and Verification Matrix

## Backend automated tests
### Health
- Returns 200 with safe service status.
- Does not expose secrets or environment values.

### Scanner
- Empty content rejected.
- Unsupported content type rejected.
- Valid model-shaped response accepted.
- Invalid enum, malformed JSON, missing required fields rejected safely.
- Gemini missing-key, timeout, quota, and network failures return controlled errors.
- Evidence snippets are grounded in supplied content.

### Journey
- Less than minimum message count rejected.
- Maximum count/length enforced.
- Stable IDs preserved.
- Model cannot invent timestamps or evidence references.

### QR
- Valid UPI URI decoded and parsed.
- Encoded values decoded correctly.
- Non-UPI QR handled explicitly.
- No QR, corrupt image, oversized file, wrong MIME, malformed URI handled.

### Emergency
- Every supported incident type returns a non-empty checklist.
- 1930 and official portal information are included for relevant India financial-fraud cases.
- Response does not promise recovery or automatic filing.

## Frontend checks
- Lint/typecheck/build run successfully.
- Scanner posts to actual backend and renders response.
- Network/provider errors are understandable and preserve input.
- Journey add/remove/reorder behavior works.
- QR upload and error states work.
- Emergency selector changes the checklist.
- Mobile width has no horizontal overflow and controls remain usable.

## Manual smoke-test examples
1. Legitimate-style message: “Your appointment is confirmed for tomorrow. View details in the official app.” Expected: no unsupported certainty; may be low/unknown with caveat.
2. Suspicious message: “Your bank account will be blocked today. Share OTP immediately using this link.” Expected: high/critical indicators with evidence.
3. Payment manipulation: “Scan this QR and enter your UPI PIN to receive your refund.” Expected: warns that entering a UPI PIN authorizes a payment, not receipt.
4. Journey: first message offers a job, second asks for a refundable fee, third pressures the user to pay immediately. Expected: possible sequence supported by message references.
5. QR containing non-UPI text. Expected: decoded text or unsupported payload, not a fraud verdict.

## Evidence recording
Record command, timestamp, environment, pass/fail, and relevant error summary. Do not write “all tests passed” unless all listed checks actually ran and passed. Do not include secrets or real personal data in screenshots or logs.
