#!/usr/bin/env node

/** ==============================================================
 * 🚚 Legacy migration
 * ---------------------------------------------------------------
 * Runs one step of the legacy bot JSON to MongoDB migration
 * (`src/migrate/cli.ts`) through tsx: backup, dry-run, execute or
 * verify. Flags after `--` go to the migration CLI. execute and
 * verify read the connection string from `MONGO_URL`.
 *
 * HOW TO RUN:
 *   npm run migrate:backup -- --source=../com-udawg-infra/.data/legacy-snapshot-2026-12-02
 *   npm run migrate:dry-run -- --source=<dir> --utc-offset=+05:30
 *   MONGO_URL=mongodb://udawg-migrate:...@127.0.0.1:27017/?authSource=admin \
 *     npm run migrate:execute -- --source=<dir>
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

import { forwardedArgs, logError, runTool } from "../../lib/tool-lib.mjs";

const MODES = ["backup", "dry-run", "execute", "verify"];
const [mode, ...rest] = forwardedArgs();

if (!MODES.includes(mode ?? "")) {
  logError(`first argument must be one of ${MODES.join(", ")}, got ${String(mode)}`);
  process.exitCode = 1;
} else {
  process.exitCode = runTool({
    label: `migrate:${mode}`,
    bin: "tsx",
    args: ["src/migrate/cli.ts", mode, ...rest],
  });
}
