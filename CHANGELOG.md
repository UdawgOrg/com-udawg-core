# Changelog

## 0.3.1

### Patch Changes

- ffd03c2: ## 🖼️ README diagrams that npm can show

  ### 🗂️ Table Of Contents
  - [✨ What changed](#-what-changed)

  ### ✨ What changed

  npmjs.com does not draw Mermaid, so the README showed raw diagram code there. It now shows rendered images with alt text. I also added usage examples for the UDAWG v2 preview and the shared types, and CONTRIBUTING is linked once. The code of the package is unchanged.

  ```mermaid
  %%{init: {"theme": "base"}}%%
  flowchart LR
    src["📝 .github/readme/*.mmd"] -- "readme:diagrams:render" --> png["🖼️ .png"]
    png --> npm["📦 npm page"]
    png --> gh["🐙 GitHub"]
    classDef violet fill:#6d28d9,stroke:#4c1d95,color:#ffffff
    classDef green fill:#22c55e,stroke:#15803d,color:#052e16
    class src,png violet
    class npm,gh green
  ```

## 0.3.0

### Minor Changes

- e61af6b: ## ⛓️ TRON networks and 🗄️ database names (D24, D25)

  ### 🗂️ Table Of Contents
  - [⛓️ Networks](#️-networks)
  - [🗄️ Database and user names](#️-database-and-user-names)
  - [🚚 Migration](#-migration)

  ### ⛓️ Networks

  I added the TRON network table: `TRON_NETWORKS`, `TRON_NETWORK_NAMES`, `isTronNetworkName`, `parseTronNetwork` and `resolveTronNetwork`, with the `TronNetwork` and `TronNetworkName` types.

  ```mermaid
  %%{init: {"theme": "base"}}%%
  flowchart LR
    env["⚙️ TRON_NETWORK"] --> r["⛓️ resolveTronNetwork"]
    r --> m["🌐 mainnet · TFLBD1…"]
    r --> s["🧪 shasta · TBLUAJ…"]
    r --> l["💻 local · UDAWG_V1_ADDRESS"]
    r -. "blank or unknown" .-> x["⛔ throws"]
    classDef violet fill:#6d28d9,stroke:#4c1d95,color:#ffffff
    classDef green fill:#22c55e,stroke:#15803d,color:#052e16
    classDef amber fill:#f59e0b,stroke:#b45309,color:#1c1917
    classDef red fill:#ef4444,stroke:#b91c1c,color:#ffffff
    class env,r violet
    class m green
    class s,l amber
    class x red
  ```

  A blank or unknown value throws instead of falling back to mainnet. `TRON_FULL_NODE_URL` overrides the node, and `UDAWG_V1_ADDRESS` sets the local token address.

  ### 🗄️ Database and user names

  `DATABASES` (`com-udawg-auth-db`, `com-udawg-api-db`, `com-udawg-analytics-db`, `com-udawg-legacy-bot-db`) and `MONGO_USERS` (`com-udawg-<service>`) hold the D24 names, so services import them instead of typing the strings.

  ### 🚚 Migration

  The legacy migration now writes `com-udawg-legacy-bot-db` and `com-udawg-auth-db` as the `com-udawg-migrate` user.

- 157b8f4: ## 🔐 The `.envs/` layout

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

### Patch Changes

- 177c7ef: ## 📖 A README for npm users

  ### 🗂️ Table Of Contents
  - [✨ What changed](#-what-changed)

  ### ✨ What changed

  I rewrote the README for developers who install the package. It has a Mermaid diagram and a usage example for every area: amounts, addresses, TronLink signatures, networks, the UDAWG v1 and v2 maths, and the shared types. Contributor material moved to CONTRIBUTING, and the README links there once.

  ```mermaid
  %%{init: {"theme": "base"}}%%
  flowchart LR
    readme["📖 README"] --> users["👩‍💻 package users"]
    contrib["🤝 CONTRIBUTING"] --> devs["🛠️ contributors"]
    readme -. "one link" .-> contrib
    classDef violet fill:#6d28d9,stroke:#4c1d95,color:#ffffff
    classDef sky fill:#38bdf8,stroke:#0369a1,color:#0c1a2b
    class readme,users violet
    class contrib,devs sky
  ```

## 0.2.0

### Minor Changes

- 1f68514: Add UDAWG v1 HODL/exchange helpers and full UDAWG v2 types and BigInt maths
- 367e18f: Add shared auth, platform, and legacy DTOs and enum guards

## 0.1.0

### Minor Changes

- 7316c9d: Migration verify passes on document counts only and reports statement gaps as information, since the stored bot balance is the live balance.
- ed6da72: Add the legacy bot JSON to MongoDB migration with backup, dry-run, execute and verify steps.
- a5e4d3e: Add bigint TRX and UDAWG units, TRON address checks, verifyMessageV2, and the UDAWG v1 buy and sell quote helpers.
