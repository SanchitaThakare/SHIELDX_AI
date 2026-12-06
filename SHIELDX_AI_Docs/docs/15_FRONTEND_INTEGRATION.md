# Frontend Integration Guide

## API client
Use one shared API client configured from the project's environment convention. Keep backend base URL configurable. Do not embed server secrets in frontend variables. Normalize non-2xx responses into typed errors.

## Scanner UI states
- Empty: explain supported input and credential warning.
- Validating: show inline validation.
- Loading: disable duplicate submission and show a truthful progress label.
- Success: render structured analysis and limitations.
- Provider error: preserve input and show retry guidance.

## Journey UI states
Support adding/removing messages, message order, per-item character count, and overall limit. Results must link each evidence item to the relevant message. Do not display invented timestamps.

## QR UI states
Show file selection, accepted format/size, upload progress, decoded result, parsed fields, unsupported payload, no QR found, and server failure. Make the non-verification warning persistent near the result.

## Emergency UI
Use predefined scenario data or the deterministic endpoint. Keep important actions prominent. External official links should open the official domains and be clearly identified.

## Quality bar
- No placeholder results in production flows.
- No inert buttons.
- No unhandled promise rejections.
- Do not clear user input on transient failure.
- Use semantic markup and accessible focus/status behavior.
- Add a small integration test or manual verification record for every route connected to the UI.
