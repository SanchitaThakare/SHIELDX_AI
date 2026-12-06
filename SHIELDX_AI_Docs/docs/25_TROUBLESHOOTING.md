# Troubleshooting

## Frontend cannot reach backend
Check the actual API base variable, backend bind address, reverse-proxy route, CORS origin, and browser network console. Do not assume a frontend build can read newly changed environment variables without rebuilding.

## Gemini authentication fails
Confirm the key is set in the backend runtime (not frontend), belongs to the intended Google AI project, is active, and has API access. Restart the backend after changing environment. Never paste the key into logs or chat.

## Gemini model not found or unavailable
Verify the model identifier currently enabled for the project and SDK version. Keep model name configurable; do not repeatedly hardcode unverified identifiers.

## Model output is not valid JSON
Use structured output if supported by the SDK, lower temperature where appropriate, validate with a schema, and return a controlled error. Do not silently replace it with a fake success payload.

## QR image does not decode
Check supported image formats, file size, image clarity, orientation, and decoder support. Return an honest “could not decode” state. Do not infer URI fields from surrounding UI text.

## Docker service exits
Inspect `docker compose ps` and `docker compose logs --tail=100`. Check missing variables, bind ports, build context, dependency install, and health checks. Redact secrets before sharing logs.

## Public site shows stale code
Confirm the deployed commit, build logs, cache behavior, and correct service/branch. Rebuild only after verifying the source and environment.
