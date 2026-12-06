# System Architecture

## Preferred logical architecture

```text
Browser UI
  ├─ Scanner / Journey / QR / Emergency screens
  └─ typed API client
          │ HTTPS
          ▼
FastAPI application (or repository's existing backend)
  ├─ request validation and rate/size limits
  ├─ scam analysis service ── Gemini API (server-side)
  ├─ journey orchestration ── scam analysis service
  ├─ QR decode + UPI parser (deterministic local logic)
  ├─ emergency guidance (deterministic content)
  └─ health endpoint
```

## Component responsibilities
- Frontend: collect only necessary inputs, render API results, handle request states.
- API layer: validate requests, apply limits, return stable response shapes.
- Gemini adapter: configure model/key, set timeout, request JSON/structured output, normalize provider failures.
- Risk service: validate model result, map allowed categories and risk levels, attach evidence and caveats.
- Journey service: orchestrate per-message and combined-context analysis without inventing dates or relationships.
- QR service: decode locally, parse URI fields deterministically, return explicit limitations.
- Emergency service: select static scenario guidance, avoiding model-generated emergency facts.

## Existing-code-first rule
This is a target logical architecture, not a mandate to recreate the application. The coding agent must inspect the repository and map existing components to these responsibilities. Reuse compatible route names, configuration, UI shell, test framework, and dependency management.

## Operational requirements
Use one configurable public frontend origin and backend API base. Keep secrets in backend environment variables. Log request IDs and error classes, but do not log raw suspicious messages or secret values. Health checks should distinguish basic application health from Gemini availability without exposing key material.
