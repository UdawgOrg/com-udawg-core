# @udawgorg/core

[![CI](https://github.com/UdawgOrg/com-udawg-core/actions/workflows/ci.yml/badge.svg)](https://github.com/UdawgOrg/com-udawg-core/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-26-brightgreen.svg)](https://nodejs.org/)

The shared library of the UpDawg platform. It holds the TRON address checks, the `bigint` maths for TRX (`sun`) and UDAWG base units, the UDAWG v1 quote helpers, and the legacy bot JSON to MongoDB migrator. Service models stay in the service that owns the database, so nothing here connects to MongoDB at import time.

## 🗂️ Table Of Contents

- [@udawgorg/core](#udawgorgcore)
  - [🗂️ Table Of Contents](#️-table-of-contents)
  - [📋 Requirements](#-requirements)
  - [🧭 Where It Fits](#-where-it-fits)
  - [💰 Money Rules](#-money-rules)
  - [⛓️ Networks and Databases](#️-networks-and-databases)
- [🗺️ Layout](#️-layout)
  - [⌨️ Key Scripts](#️-key-scripts)
  - [🔐 Env Files](#-env-files)
  - [📦 Publishing](#-publishing)
  - [🔗 Links](#-links)

## 📋 Requirements

- Node.js 26 (`.nvmrc`, `engines` `>=26.0.0 <27.0.0`)
- npm, with installs through `npm run setup` (`npm clean-install`)
- Git and Git Flow AVH
- `gh`, logged in with the `project` scope for the board moves

## 🧭 Where It Fits

`com-udawg-core` is a direct clone of [`itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) with the shared UdawgOrg files on top. It is Step 1 of the build order in [`com-udawg-infra/PLAN.md`](https://github.com/UdawgOrg/com-udawg-infra/blob/main/PLAN.md), next to `infra` and `contracts`. The specification lives in [`com-udawg-infra`](https://github.com/UdawgOrg/com-udawg-infra): this repo is section 4 of `manuals/TEMPLATES.md`.

```mermaid
flowchart LR
    Core["@udawgorg/core"]:::core --> Auth["com-udawg-auth"]:::svc
    Core --> Api["com-udawg-api"]:::svc
    Core --> Bot["com-udawg-telegram-bot"]:::svc
    Core --> Dapp["com-udawg-dapp"]:::web
    Core --> Migrate["npm run migrate:*"]:::job
    Migrate --> Mongo[("MongoDB legacy + auth")]:::db
    classDef core fill:#6366f1,color:#fff
    classDef svc fill:#3b82f6,color:#fff
    classDef web fill:#22c55e,color:#000
    classDef job fill:#f59e0b,color:#000
    classDef db fill:#334155,color:#fff
```

| Backlog   | What lands here                                                                        |
| :-------- | :------------------------------------------------------------------------------------- |
| `CORE-01` | Address checks, `bigint` token maths, and the UDAWG v1 quote helpers.                  |
| `CORE-02` | TRON address normalizer, `verifyMessageV2`, and the separate TRX and UDAWG unit maths. |
| `CORE-03` | The legacy bot JSON to MongoDB migration: backup, dry-run, execute, verify.            |

## 💰 Money Rules

- Every exported amount is a `bigint`. A JavaScript `number` never carries an amount, because UDAWG v1 balances reach about 2.4 × 10²⁶ base units.
- "sun" is the TRX base unit. UDAWG base units are a separate unit. `toSun` / `fromSun` and `toUdawgBase` / `fromUdawgBase` stay separate functions.
- In JSON and MongoDB an amount is a decimal string or `Decimal128`.

## ⛓️ Networks and Databases

- `resolveTronNetwork(process.env)` reads `TRON_NETWORK` (`mainnet`, `shasta` or `local`; ARCHITECTURE D25) and returns the full node, chain id, UDAWG v1 address and explorer. A blank or unknown value throws; it never falls back to mainnet. `TRON_FULL_NODE_URL` overrides the node, and `UDAWG_V1_ADDRESS` sets the address of the copy deployed on the local node.
- `DATABASES` and `MONGO_USERS` hold the D24 names (`com-udawg-auth-db`, `com-udawg-api-db`, `com-udawg-analytics-db`, `com-udawg-legacy-bot-db`; users `com-udawg-<service>`), so every service imports them instead of writing the strings.

## 🗺️ Layout

```text
.claude/            Shared workspace rules, settings, agents, skills and commands
.devenv/            Script library (prepare, setup, lib, tools, deps, utils)
.husky/             Git hooks (Husky)
.github/            Issue forms, PR template, workflows, labels, CONTRIBUTING, CITATION
.envs/              Documented env samples (real files are gitignored)
configs/            ESLint, Prettier, Vitest, TypeDoc, tsconfig pieces
docs/               TypeDoc site (tracked)
src/                Library source
tests/              Consumer, unit, and devenv helper tests
```

## ⌨️ Key Scripts

I run every command through `npm run <script>` or a `./.devenv` script.

| Script                                   | Purpose                                                             |
| :--------------------------------------- | :------------------------------------------------------------------ |
| `npm run setup`                          | Git and Node checks, `npm clean-install` (runs `prepare`), `check`  |
| `npm run check`                          | Typecheck, format, lint, layout, env, tests, build (the CI gate)    |
| `npm run env:init`                       | Create missing `.envs/` files from the samples (never overwrites)   |
| `npm run env:check`                      | Check the `.envs/` samples and any real env files                   |
| `npm run gf:feature:start -- <n>-<slug>` | Branch off `develop` for an open issue and move its card            |
| `npm run changeset:add`                  | Record the version bump on the topic branch                         |
| `npm run gf:feature:publish`             | Push the branch and open the pull request                           |
| `npm run gh:issue:create`                | Create an issue from `.github/ISSUE_BODY.md` (or `BODY_FILE`)       |
| `npm run gh:project:status -- <n> <col>` | Move one issue's card on the Master Roadmap board                   |
| `npm run gh:milestone:ensure -- <title>` | Create a milestone when it is missing                               |
| `npm run npm:pack:smoke`                 | Dry-run pack asserts `dist/` is in the publish tarball              |
| `npm run git:tag:version`                | Create (and optionally `--push`) `v*` from `package.json` on `main` |
| `npm run gf:release:backmerge`           | Merge `main` back into `develop` through a PR after a release       |
| `npm run git:pull`                       | Fast-forward the current branch from origin (no merge or rebase)    |
| `npm run docify:typedoc`                 | Regenerate the TypeDoc site into `docs/`                            |

The full script table lives in [CONTRIBUTING](.github/CONTRIBUTING.md). Tutorials are in [HOW-TO](.github/HOW-TO.md).

## 🔐 Env Files

I run `npm run setup` once; its `prepare` step runs `npm run env:init`, which creates the real `.envs/` files from the committed samples. The layout and load order are in [`com-udawg-infra/manuals/LOCAL-DEV-GUIDE.md`](https://github.com/UdawgOrg/com-udawg-infra/blob/main/manuals/LOCAL-DEV-GUIDE.md) §3.

- The published library never reads `.envs/` and never loads env files on import.
- Only the `npm run migrate:*` wrapper loads `.envs/` (Node's built-in `process.loadEnvFile`, no dotenv). A value set in the shell always wins.
- `MONGO_URL` is the only runtime variable. `migrate:backup` and `migrate:dry-run` never need it; `migrate:execute` and `migrate:verify` use the `com-udawg-migrate` user from `.envs/.env.development.local`.

## 📦 Publishing

`@udawgorg/core` is public on npm under the `udawgorg` org. A `v*` tag push runs `release.yml`, which publishes through npm trusted publishing (OIDC), so no npm token is stored anywhere. The repository is public, so each release carries npm provenance. `npm publish --access` comes from `publishConfig.access`. If the repository ever goes private, `release.yml` sets `NPM_PROVENANCE=false`, because npm makes provenance only for public repositories.

One-time setup, run by an npm owner of `udawgorg` from an up-to-date `develop`:

| Script                              | Purpose                                                 |
| :---------------------------------- | :------------------------------------------------------ |
| `npm run npm:publish:local`         | Reserve the name with the `0.0.0` publish (asks first)  |
| `npm run npm:trust`                 | Link `release.yml` as the trusted publisher (needs 2FA) |
| `npm run npm:deprecate:reservation` | Deprecate `0.0.0` once the first real release is on npm |

## 🔗 Links

- [Contributing](.github/CONTRIBUTING.md)
- [How-to FAQ](.github/HOW-TO.md)
- [Support](.github/SUPPORT.md)
- [Code of Conduct](.github/CODE_OF_CONDUCT.md)
- [Security](.github/SECURITY.md)
- [Citation](.github/CITATION.cff)
- [License](LICENSE)
