# Primary User Flows

## A. Scam Scanner
1. User opens Scanner.
2. User chooses message/email/URL and pastes content.
3. UI explains not to paste OTPs, PINs, passwords, or full banking credentials.
4. Client validates a non-empty input and reasonable length.
5. Backend validates again and calls Gemini using a constrained prompt.
6. Backend parses and validates structured output.
7. UI displays risk level, score if supported, summary, highlighted evidence, tactics, safe actions, and limitations.
8. User can copy a concise report or start an emergency checklist.

## B. Scam Journey
1. User adds two or more messages in order, with optional user-entered labels/dates.
2. UI makes clear that dates are supplied by the user and are not inferred from message text.
3. Backend assesses each message and the combined context.
4. Response identifies possible connections and stages, with supporting evidence per stage.
5. UI labels uncertain connections and allows the user to review original messages.

## C. UPI & QR Guardian
1. User uploads a QR image.
2. Backend checks file size/type and decodes the QR locally.
3. If decoded payload begins with a supported UPI URI, parse fields such as `pa`, `pn`, `am`, `cu`, `tn`, and `tr`.
4. UI explains the embedded request, including amount and payee label if present.
5. UI warns that this is not beneficiary verification and scanning alone cannot establish legitimacy.

## D. Emergency Recovery
1. User chooses what happened: transferred money, shared OTP/password, clicked link, installed app, granted remote access, or unsure.
2. Backend or frontend returns a deterministic checklist relevant to the selected scenario.
3. Checklist prioritizes stopping further exposure, contacting the bank/payment provider through known official channels, preserving evidence, and reporting promptly.
4. For India, display 1930 and the official portal link. Do not claim the app has filed a complaint.

## Shared UX requirements
Every flow needs clear loading, success, empty, invalid-input, network-error, and provider-unavailable states. Avoid guilt or blame. Use concise instructions and make urgent next actions easy to find.
