# Limitations and Roadmap

## MVP limitations
- AI analysis can be incorrect and may miss context.
- Sender identity and URL ownership are not verified unless a separately documented trusted service is integrated.
- A QR payload can be decoded, but beneficiary ownership/reputation is not established.
- UPI field presence or absence does not prove safety or fraud.
- Emergency guidance is general and cannot guarantee an institution's response or recovery of money.
- Supported formats and languages may be limited by current implementation.

## Near-term improvements
- Expand multilingual scam examples and evaluations.
- Add safe URL reputation checks using carefully selected providers and SSRF-safe architecture.
- Add OCR with user confirmation and visible extraction preview.
- Improve evidence grounding and benchmark precision/recall on a curated, consent-safe dataset.
- Add optional encrypted incident reports with explicit consent and deletion controls.
- Add abuse controls, rate limits, monitoring, and structured privacy review.

## Longer-term ideas (not MVP commitments)
- Community-reviewed scam pattern library.
- Verified links to official organization channels.
- Accessibility and regional-language improvements.
- Integrations with telecom/bank reporting workflows only where official APIs and authorization exist.

## Roadmap gate
Each new feature must define its data source, evidence quality, threat model, privacy impact, failure behavior, and measurable evaluation before it is presented as protection.
