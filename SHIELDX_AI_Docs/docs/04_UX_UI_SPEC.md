# UX / UI Specification

## Visual direction
Use a calm, trustworthy security product aesthetic: deep navy or charcoal surfaces, restrained blue/cyan accent, accessible contrast, clean typography, clear spacing, and limited decorative gradients. Avoid excessive glow, crowded cards, tiny text, and alarmist red everywhere.

## Information architecture
- Overview: explains the four pillars and offers direct entry points.
- Scam Scanner: primary input and evidence-backed result.
- Scam Journey: multi-message workspace and timeline.
- UPI & QR Guardian: upload/preview, decode outcome, parsed fields, limitations.
- Emergency Help: incident selector and ordered checklist.

Retain existing navigation patterns if they already work. Do not redesign the sidebar or shell without a genuine need.

## Result presentation
- Risk level label plus a plain-language explanation.
- Score only when its derivation is defined and consistent; do not imply scientific certainty.
- Evidence cards quote short snippets from the submitted content and explain why each matters.
- Actions are specific and non-destructive (pause, independently verify, contact provider through official channel).
- Limitations are visible, not hidden in a tooltip.

## Interaction requirements
- Disable submit only while a request is in progress or input is invalid.
- Show progress text such as “Analyzing the message…” without fake percentages.
- Preserve user input after an error so it can be retried.
- Copy buttons must copy actual displayed content and show feedback.
- File input displays accepted types and size cap before upload.
- No buttons that do nothing. Remove unfinished controls from the MVP.

## Responsive and accessible behavior
- Mobile-first layout with one-column forms and results.
- Keyboard-accessible controls and visible focus states.
- Associate labels with form elements.
- Use semantic headings and status announcements where supported.
- Do not rely on color alone to communicate risk.
