# Public GitHub Release Checklist

## Repository hygiene
- Remove secrets, private keys, local environment files, logs, dumps, and personal data.
- Confirm `.gitignore` covers `.env*` except `.env.example`, caches, virtual environments, build output, uploads, and local databases as appropriate.
- Inspect staged changes and recent history for accidentally committed secrets. If exposed, rotate them; deleting a file in a later commit does not revoke the secret.
- Keep lockfiles and required project configuration.

## README content
Include problem, solution, features, screenshots, architecture, stack, setup, environment variables, exact run commands, test commands, limitations, demo URL, and license (only if chosen).

## Release steps
```bash
git status
git diff --check
git diff --stat
# Inspect the full diff and verify secrets are absent.
git add <reviewed-files>
git commit -m "Build SHIELDX AI hackathon MVP"
git push origin <branch>
```

Do not run destructive history rewrites, force-push, or change the remote without explicit approval. Confirm the repository is public only if that is the intended submission requirement. Verify the live README and exact deployed commit after pushing.
