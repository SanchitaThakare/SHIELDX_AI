# Environment Configuration

Use the variable names already supported by the repository. Suggested backend variables:

| Variable | Purpose | Example |
|---|---|---|
| `GEMINI_API_KEY` | Server-side Google AI key | `<set-in-secret-store>` |
| `GEMINI_MODEL` | Enabled model identifier | `<configured-model>` |
| `APP_ENV` | Runtime environment | `development` / `production` |
| `CORS_ORIGINS` | Allowed frontend origins | `http://localhost:3000` |
| `REQUEST_TIMEOUT_SECONDS` | Provider/request timeout | `30` |
| `MAX_MESSAGE_CHARS` | Scanner input cap | `12000` |
| `MAX_QR_UPLOAD_BYTES` | QR upload limit | `5242880` |

Suggested frontend variable, only if compatible with the framework:
- Next.js public variable such as `NEXT_PUBLIC_API_BASE_URL`, or the equivalent Vite variable. It must contain only a public API URL, never a secret.

## Example policy
- Commit `.env.example`, not `.env`.
- Validate required production variables at startup.
- Keep development and production values separate.
- Do not print complete environment configuration in logs.
- Ensure frontend build artifacts do not contain the Gemini key.

The exact names must match the configuration loader in the existing repository. Update this table after inspecting the implementation.
