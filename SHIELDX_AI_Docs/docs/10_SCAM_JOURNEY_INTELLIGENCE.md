# Scam Journey Intelligence

## Purpose
Analyze several messages as a possible sequence rather than treating each one as isolated. The feature is the product's signature differentiator, but it must not overstate causal links.

## Example stage taxonomy
1. Initial contact or bait.
2. Trust building or social proof.
3. Authority or identity impersonation.
4. Fear, urgency, or scarcity.
5. Isolation or discouraging outside advice.
6. Credential, remote-access, or financial demand.
7. Follow-up pressure or recovery scam.

Stages are optional. Real incidents may skip or reorder them. The model must not force all stages into every result.

## Input rules
- Require at least two messages for a journey view.
- Use stable client-generated IDs.
- Keep user-supplied dates/labels separate from AI inference.
- Set per-item and total length limits.
- Make it easy for the user to delete a message before analysis.

## Analysis strategy
1. Analyze each message independently or extract evidence from each.
2. Compare actors, claims, links, phone numbers, payment requests, and recurring language only as present in the text.
3. Identify possible relationships and state why they may be connected.
4. Build a stage sequence only where evidence supports it.
5. Return references to message IDs and short evidence snippets.
6. State alternative explanations and missing information.

## UI requirements
Display messages in the user's supplied order. Draw a timeline only from that order and known user-provided dates. Mark AI-inferred stage connections as “possible”. Provide a clear “not independently verified” note.

## Prohibited behavior
Do not invent chronology, actors, hidden relationships, sender identities, payment completion, or actual victim loss. Do not merge messages merely because they share generic words such as “account” or “urgent”.
