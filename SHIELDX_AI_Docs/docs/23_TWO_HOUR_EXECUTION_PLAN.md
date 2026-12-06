# Two-Hour MVP Execution Plan

This plan assumes an existing repository and a working development environment. It is a prioritization guide, not a guarantee that every deployment task will fit.

| Time | Work | Exit condition |
|---|---|---|
| 0–15 min | Audit folders, manifests, run commands, current failures, env wiring | Know how app starts and where Gemini is configured |
| 15–40 min | Fix health + Gemini scanner route and schema | One real scan works or clear provider error is shown |
| 40–60 min | Connect scanner UI and error/loading states | User can submit and see real response |
| 60–75 min | Journey thin implementation | Multiple messages accepted; output cites message IDs |
| 75–90 min | QR decode/parse and emergency checklist | Real decode path and deterministic recovery choices work |
| 90–105 min | Tests, frontend build, integration fixes | Critical checks run; failures recorded honestly |
| 105–120 min | README, env example, Git hygiene, deploy if ready | Public repo/deployment only if safe and verified |

## If behind schedule
Prioritize a verified scanner path, a real health check, and a truthful emergency checklist. Keep journey/QR routes clearly marked unavailable until actually implemented rather than returning sample results. Do not sacrifice secret hygiene for a rushed push.
