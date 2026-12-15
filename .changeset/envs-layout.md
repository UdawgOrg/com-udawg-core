---
"@udawgorg/core": minor
---

I added the `.envs/` layout: five documented samples (`NODE_ENV`, `MONGO_URL`, `NPM_DIST_TAG`), `npm run env:init` and `npm run env:check` (now part of `npm run check`), and `prepare` creates the missing real files. Only the `npm run migrate:*` wrapper loads `.envs/` with Node's built-in `process.loadEnvFile`, so `MONGO_URL` for the `udawg-migrate` user can live in `.envs/.env.development.local`. The published library still never loads env files on import.
