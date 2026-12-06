# Data Models

Use the repository's existing schema style. The following describes the contract, not a requirement to add a database.

## Enumerations
- `ContentType`: `message | email | url`
- `RiskLevel`: `low | medium | high | critical | unknown`
- `ScamCategory`: `phishing | impersonation | payment_request | job_scam | investment_scam | lottery_prize | remote_access | other | unknown`
- `IncidentType`: `money_transferred | otp_shared | password_shared | clicked_link | installed_app | remote_access_granted | personal_data_shared | unsure`

## ScamAnalysis
- `category`: allowed category.
- `risk_level`: calibrated level.
- `risk_score`: optional integer 0–100, only if score policy is implemented.
- `summary`: concise explanation.
- `warning_signs`: list of `{evidence, reason}` items, each anchored in input.
- `manipulation_tactics`: controlled labels, not an unrestricted claim list.
- `recommended_actions`: prioritized, non-destructive next steps.
- `verification_limitations`: what the system did not independently check.

## JourneyAnalysis
- `overall_risk_level`, `summary`, `possible_connections`, `stages`, `recommended_actions`, `limitations`.
- Each connection includes a short explanation and references to message IDs/evidence snippets.
- Each stage includes a stage label, evidence references, and confidence/uncertainty wording.
- Timestamps are included only when explicitly supplied by the user and must retain their source.

## UPIAnalysis
- `decoded`: boolean.
- `payload_type`: `upi_uri | text | unknown`.
- `fields`: parsed supported fields, optional.
- `amount`: preserve the original string and validate numeric form before formatting.
- `currency`: do not assume more than what the payload states.
- `warnings`: deterministic observations.
- `limitations`: prominently state non-verification.

## Persistence
Persistence is optional for MVP. Prefer no server-side storage of message content. If storing reports later, define purpose, consent, access controls, retention period, deletion, encryption at rest, and audit behavior before implementation.
