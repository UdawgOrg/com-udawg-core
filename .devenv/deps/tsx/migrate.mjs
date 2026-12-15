#!/usr/bin/env node

/** ==============================================================
 * 🚚 Legacy migration
 * ---------------------------------------------------------------
 * Runs one step of the legacy bot JSON to MongoDB migration
 * (`src/migrate/cli.ts`) through tsx: backup, dry-run, execute or
 * verify. Flags after `--` go to the migration CLI. execute and
 * verify read the connection string from `MONGO_URL`. Before tsx
 * starts, this wrapper loads `.envs/` (`loadEnv`, built-in
 * `process.loadEnvFile`), so `MONGO_URL` can live in
 * `.envs/.env.<NODE_ENV>.local`. A shell value always wins. The
 * published library never loads env files.
 *
 * HOW TO RUN:
 *   npm run migrate:backup -- --source=../com-udawg-infra/.data/legacy-snapshot-2026-12-02
 *   npm run migrate:dry-run -- --source=<dir> --utc-offset=+05:30
 *   npm run migrate:execute -- --source=<dir>   # MONGO_URL from .envs/
 *   node .devenv/deps/tsx/migrate.mjs verify --source=<dir>
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm scripts `migrate:backup`, `migrate:dry-run`, `migrate:execute`, `migrate:verify`.
 *
 * @module tsx-migrate
 *
 * @example
 * // Write the sanitized output and the reject report without touching MongoDB:
 * //   npm run migrate:dry-run -- --source=<dir>
 */

import { loadEnv } from "../../lib/load-env.mjs";
import { forwardedArgs, logError, runTool } from "../../lib/tool-lib.mjs";

const MODES = ["backup", "dry-run", "execute", "verify"];
const [mode, ...rest] = forwardedArgs();

if (!MODES.includes(mode ?? "")) {
  logError(`first argument must be one of ${MODES.join(", ")}, got ${String(mode)}`);
  process.exitCode = 1;
} else {
  loadEnv();
  process.exitCode = runTool({
    label: `migrate:${mode}`,
    bin: "tsx",
    args: ["src/migrate/cli.ts", mode, ...rest],
  });
}
