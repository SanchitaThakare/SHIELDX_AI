# UPI & QR Guardian

## Goal
Explain what information is embedded in a QR code and whether it appears to encode a UPI payment request. This feature does not authenticate the payee or certify the transaction as safe.

## Processing pipeline
1. Validate upload size and inspect actual file type; do not trust filename extension alone.
2. Decode QR using a maintained local library already present or a lightweight dependency approved for the project.
3. Return a clear message if no QR is found or if multiple codes are ambiguous.
4. Parse only supported UPI URI forms such as `upi://pay?...` using a standards-aware URL parser.
5. Extract known query fields: `pa` (payee address/UPI ID), `pn` (payee name label), `am` (amount), `cu` (currency), `tn` (transaction note), and `tr` (reference). Preserve raw values safely and URL-decode correctly.
6. Apply deterministic checks and render explanation.

## Important interpretation
- A QR that contains a `upi://pay` URI generally represents a payment request to the encoded payee; it is not a “scan to receive money” guarantee.
- A person may be manipulated into scanning a QR under a false refund/reward story. Explain that receiving money does not ordinarily require entering a UPI PIN to send a payment.
- Never ask the user to enter a UPI PIN or OTP in SHIELDX AI.
- `pa` and `pn` are supplied payload values; they do not prove that a beneficiary is genuine or owns a claimed brand.
- Missing amount does not imply safety or fraud. Amount may be entered later in the payment app.

## Response fields
`decoded`, `payload_type`, `raw_scheme`, `payee_address`, `payee_name`, `amount`, `currency`, `transaction_note`, `reference`, `warnings`, `limitations`.
Avoid rendering unnecessary raw data if it contains personal information.

## Tests
Valid UPI payment URI; percent-encoded fields; optional/missing amount; non-UPI text QR; unreadable image; oversized image; invalid MIME; malformed URI; multiple QR ambiguity.
