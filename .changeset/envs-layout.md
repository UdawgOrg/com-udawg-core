---
"@udawgorg/core": minor
---

## 🔐 The `.envs/` layout

### 🗂️ Table Of Contents

- [📁 Samples and scripts](#-samples-and-scripts)
- [🛡️ What the package reads](#️-what-the-package-reads)

### 📁 Samples and scripts

I added the `.envs/` layout: five documented samples (`NODE_ENV`, `MONGO_URL`, `NPM_DIST_TAG`), `npm run env:init` and `npm run env:check`. `env:check` is now part of `npm run check`, and `prepare` creates the missing real files.

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  samples["📄 .envs/*.sample"] -- "env:init" --> real["🔐 .envs/.env.* (gitignored)"]
  real -- "process.loadEnvFile" --> migrate["🚚 npm run migrate:*"]
  pkg["📦 published library"] -. "never reads" .-> real
  classDef sky fill:#38bdf8,stroke:#0369a1,color:#0c1a2b
  classDef amber fill:#f59e0b,stroke:#b45309,color:#1c1917
  classDef green fill:#22c55e,stroke:#15803d,color:#052e16
  class samples sky
  class real,migrate amber
  class pkg green
```

### 🛡️ What the package reads

Only the `npm run migrate:*` wrapper loads `.envs/`, with Node's built-in `process.loadEnvFile`. So `MONGO_URL` for the `com-udawg-migrate` user can live in `.envs/.env.development.local`. The published library still never loads env files on import.
