/** ==============================================================
 * ⌨️ Migration CLI
 * ---------------------------------------------------------------
 * Reads the mode and the `--` options, then runs one migration
 * step. Exits non-zero on any failure. Called only through the
 * `npm run migrate:*` scripts.
 *
 * HOW TO RUN:
 *   npm run migrate:dry-run -- --source=../udawg-game-bot/data/udawg-game-bot
 *   npm run migrate:execute -- --source=<dir> --utc-offset=+05:30
 *   MONGO_URL=mongodb://udawg-migrate:…@host:27017/?authSource=admin npm run migrate:verify -- --source=<dir>
 *
 * Options:
 *   --source=<dir>             the bot's data folder (required)
 *   --out=<dir>                backups and reports (default .data/migrate)
 *   --utc-offset=<±HH:MM>      the bot host's zone for zone-less dates (default +00:00)
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { parseUtcOffset } from "./legacy-value.js";
import { backup, dryRun, execute, verify, type MigrateOptions } from "./run.js";

const [mode, ...args] = process.argv.slice(2);

/**
 * @param name - An option name without dashes.
 * @returns The value of `--name=value`, or `undefined`.
 */
function option(name: string): string | undefined {
  const prefix = `--${name}=`;
  return args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

const unknown = args.filter((arg) => !/^--(source|out|utc-offset)=/.test(arg));
if (unknown.length > 0) {
  console.error(`❌ unknown option ${unknown.join(" ")}: use --source, --out, --utc-offset`);
  process.exit(1);
}

const source = option("source");
if (source === undefined || source === "") {
  console.error("❌ --source=<dir> is required");
  process.exit(1);
}

const options: MigrateOptions = {
  source,
  out: option("out") ?? ".data/migrate",
  offsetMinutes: parseUtcOffset(option("utc-offset") ?? "+00:00"),
  mongoUrl: process.env.MONGO_URL ?? "",
  log: (line) => {
    console.log(`ℹ️  ${line}`);
  },
};

try {
  if (mode === "backup") {
    await backup(options);
  } else if (mode === "dry-run") {
    await dryRun(options);
  } else if (mode === "execute") {
    await execute(options);
  } else if (mode === "verify") {
    const result = await verify(options);
    if (!result.ok) {
      process.exitCode = 1;
    }
  } else {
    console.error(`❌ unknown mode ${String(mode)}: use backup, dry-run, execute, or verify`);
    process.exitCode = 1;
  }
} catch (error) {
  console.error(
    `❌ migrate ${String(mode)} failed: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exitCode = 1;
}
