# VPS Deployment Guide

## Before deployment
Confirm the project runs locally, environment variables are documented, frontend production build succeeds, backend health works, and no secrets are committed. Confirm the VPS OS, runtime, ports, domain, and reverse proxy already in use rather than assuming them.

## Recommended simple deployment
Use the existing deployment model if one is already configured. For a containerized project, use separate frontend/backend services and a reverse proxy with HTTPS. Persist only data that is intentionally stored. Do not expose database ports publicly.

## Deployment sequence
1. SSH to the VPS using the provider's recommended secure account.
2. Install or verify Docker/Compose (or the existing runtime).
3. Clone the public repository or pull the approved release.
4. Create the backend environment file securely on the VPS; never commit it.
5. Set the frontend public API base to the deployed backend URL.
6. Build and start services with the repository's confirmed Compose or deployment command.
7. Check service status and logs; confirm no key values are printed.
8. Configure domain and HTTPS at the reverse proxy.
9. Test frontend, API health, Gemini-backed scan, QR decode, and emergency flow from a browser.
10. Record rollback steps and the deployed commit hash.

## Operational checks
- Health endpoint returns expected status.
- CORS permits only the real frontend origin.
- HTTPS is enabled.
- Upload and request limits are active.
- Gemini errors are controlled and do not leak keys.
- Logs omit raw user evidence.
- Restart policy is configured appropriately.

## Generic commands — adapt to actual repository
```bash
# On VPS, after connecting by SSH:
git clone <PUBLIC_REPOSITORY_URL>
cd <REPOSITORY_DIRECTORY>
# Create/configure backend environment securely; do not commit it.
docker compose up -d --build
docker compose ps
docker compose logs --tail=100
```

If Docker is not part of the project, use its documented process manager/service setup. Never paste actual VPS passwords, private keys, or API keys into chat or Git.
