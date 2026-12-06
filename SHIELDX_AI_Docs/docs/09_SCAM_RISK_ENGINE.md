# Scam Risk Engine

## Role
The risk engine presents structured indicators from the user-provided content. It is not a fraud oracle and must not be described as a bank-grade fraud detector.

## Example indicators
- Unusual urgency, threats, or countdowns.
- Requests for OTP, UPI PIN, password, CVV, or remote access.
- Payment demanded to receive a refund, prize, job, loan, or parcel.
- Impersonation of a bank, government department, courier, employer, or known person.
- Suspicious link text, shortened link, mismatched brand wording, or request to leave an official app.
- Requests to keep the conversation secret or avoid independent verification.

## Risk categories
Use descriptive levels, not implied certainty:
- `low`: few or no obvious indicators in supplied content; still not proof of safety.
- `medium`: one or more concerning signals requiring independent verification.
- `high`: strong indicators such as credential requests, coercive urgency, or payment pressure.
- `critical`: content directly urges disclosure of sensitive credentials, remote control, or immediate irreversible financial action.
- `unknown`: insufficient or unsupported input.

## Scoring
A score from 0–100 is optional. If implemented, define a deterministic mapping or calibration policy, make it consistent, and call it an indicator score—not probability of fraud. Do not let a free-form model integer be presented as statistically calibrated.

## Evidence model
Every warning must include: (a) exact short evidence from input, (b) why it is concerning, and (c) a safe action. If there is no supporting evidence, do not invent a warning. Avoid copying long message sections into results.

## Safe actions
Pause before paying; do not share credentials; independently contact the organization using an app, card, statement, or official website already known to the user; avoid calling numbers included in the suspicious message; preserve evidence; contact the bank/payment provider quickly if money or credentials were exposed.
