/** ==============================================================
 * 🚚 Migration modes
 * ---------------------------------------------------------------
 * The four steps of the legacy bot JSON to MongoDB migration
 * (KT.md §3, ARCHITECTURE.md §4.1): backup, dry-run, execute,
 * verify. Only execute and verify open MongoDB.
 *
 * HOW TO RUN:
 *   npm run migrate:backup -- --source=../udawg-game-bot/data/udawg-game-bot
 *   npm run migrate:dry-run -- --source=<dir>
 *   npm run migrate:execute -- --source=<dir>
 *   npm run migrate:verify -- --source=<dir>
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { findBalanceMismatches } from "./balances.js";
import { executeLoad, verifyLoad } from "./load.js";
import { connectMongoTarget } from "./mongo-target.js";
import { LEGACY_FILES, sanitizeLegacy } from "./sanitize.js";

/** Options shared by the four modes. */
export interface MigrateOptions {
  /** The bot's data folder holding the seven JSON files. */
  readonly source: string;
  /** Where backups and dry-run reports go. Stays local: `.data/` is never committed. */
  readonly out: string;
  /** The bot host's UTC offset in minutes, for the zone-less date formats. */
  readonly offsetMinutes: number;
  /** Let verify pass while it still lists balance mismatches. */
  readonly allowBalanceMismatch: boolean;
  /** The MongoDB URL for execute and verify. */
  readonly mongoUrl: string;
  /** Where progress lines go. */
  readonly log: (line: string) => void;
}

/**
 * Reads the seven legacy files.
 *
 * @param source - The bot's data folder.
 * @returns File contents keyed by file name.
 */
export async function readLegacyFiles(source: string): Promise<Record<string, string>> {
  const raw: Record<string, string> = {};
  for (const name of LEGACY_FILES) {
    raw[name] = await readFile(path.join(source, name), "utf8");
  }
  return raw;
}

/**
 * @param date - Any instant.
 * @returns A file-name-safe UTC stamp, such as `20261209T013000Z`.
 */
function stamp(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+Z$/, "Z");
}

/**
 * @param text - Any text.
 * @returns Its SHA-256 as hex.
 */
function sha256(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

/**
 * Copies the seven files into a timestamped folder with a SHA256SUMS file, and checks the copy.
 *
 * @param options - Source, output folder and logger.
 * @returns The backup folder.
 */
export async function backup(options: MigrateOptions): Promise<string> {
  const raw = await readLegacyFiles(options.source);
  const dir = path.join(options.out, `backup-${stamp(new Date())}`);
  await mkdir(dir, { recursive: true });
  const sums: string[] = [];
  for (const name of LEGACY_FILES) {
    const text = raw[name] ?? "";
    await writeFile(path.join(dir, name), text);
    const copied = await readFile(path.join(dir, name), "utf8");
    if (sha256(copied) !== sha256(text)) {
      throw new Error(`backup copy of ${name} does not match the source`);
    }
    sums.push(`${sha256(text)}  ${name}`);
  }
  await writeFile(path.join(dir, "SHA256SUMS"), `${sums.join("\n")}\n`);
  options.log(`backed up ${String(LEGACY_FILES.length)} files to ${dir}`);
  return dir;
}

/**
 * Writes `sanitized.json` and `rejects.json`. Never opens MongoDB.
 *
 * @param options - Source, output folder, UTC offset and logger.
 * @returns The report folder and the counts.
 */
export async function dryRun(
  options: MigrateOptions,
): Promise<{ dir: string; counts: Record<string, number>; rejects: number; warnings: number }> {
  const sanitized = sanitizeLegacy(await readLegacyFiles(options.source), options.offsetMinutes);
  const dir = path.join(options.out, `dry-run-${stamp(new Date())}`);
  await mkdir(dir, { recursive: true });
  const mismatches = findBalanceMismatches(sanitized.collections);
  await writeFile(path.join(dir, "sanitized.json"), `${JSON.stringify(sanitized, null, 2)}\n`);
  await writeFile(
    path.join(dir, "rejects.json"),
    `${JSON.stringify({ issues: sanitized.issues, balanceMismatches: mismatches }, null, 2)}\n`,
  );
  const counts: Record<string, number> = Object.fromEntries(
    Object.entries(sanitized.collections).map(([name, docs]) => [`legacy.${name}`, docs.length]),
  );
  counts["auth.users"] = sanitized.authLinks.length;
  counts["auth.identityLinks"] = sanitized.authLinks.length * 2;
  const rejects = sanitized.issues.filter((item) => item.level === "reject").length;
  const warnings = sanitized.issues.length - rejects;
  for (const [name, count] of Object.entries(counts)) {
    options.log(`${name}: ${String(count)}`);
  }
  options.log(
    `${String(rejects)} rejects, ${String(warnings)} warnings, ${String(mismatches.length)} balance mismatches`,
  );
  options.log(`report written to ${dir}`);
  return { dir, counts, rejects, warnings };
}

/**
 * Loads `legacy` plus `auth.users` and `auth.identityLinks`, all or nothing.
 *
 * @param options - Source, UTC offset, MongoDB URL and logger.
 * @returns How the load was made atomic and what it wrote.
 */
export async function execute(
  options: MigrateOptions,
): Promise<Awaited<ReturnType<typeof executeLoad>>> {
  const sanitized = sanitizeLegacy(await readLegacyFiles(options.source), options.offsetMinutes);
  const { target, close } = await connectMongoTarget(options.mongoUrl);
  try {
    const result = await executeLoad(target, sanitized, new Date());
    for (const [name, count] of Object.entries(result.written)) {
      options.log(`${name}: ${String(count)} written`);
    }
    options.log(
      result.mode === "transaction"
        ? "committed in one transaction"
        : "standalone server: written with rollback on failure (no transaction)",
    );
    options.log("next: npm run migrate:verify, then disable the udawg-migrate user");
    return result;
  } finally {
    await close();
  }
}

/**
 * Counts what was loaded and lists every stored balance that the statement does not explain.
 *
 * @param options - Source, UTC offset, MongoDB URL, mismatch policy and logger.
 * @returns Whether verify passed, the count rows, and the balance mismatches.
 */
export async function verify(options: MigrateOptions): Promise<{
  ok: boolean;
  counts: Awaited<ReturnType<typeof verifyLoad>>;
  mismatches: ReturnType<typeof findBalanceMismatches>;
}> {
  const sanitized = sanitizeLegacy(await readLegacyFiles(options.source), options.offsetMinutes);
  const mismatches = findBalanceMismatches(sanitized.collections);
  const { target, close } = await connectMongoTarget(options.mongoUrl);
  try {
    const counts = await verifyLoad(target, sanitized);
    for (const row of counts) {
      const mark = row.expected === row.actual ? "ok" : "MISMATCH";
      options.log(
        `${mark} ${row.collection}: expected ${String(row.expected)}, found ${String(row.actual)}`,
      );
    }
    for (const row of mismatches) {
      options.log(
        `balance ${row.telegramUserId}: stored ${row.stored} TRX, statement ${row.computed} TRX, difference ${row.difference}`,
      );
    }
    const countsOk = counts.every((row) => row.expected === row.actual);
    const ok = countsOk && (mismatches.length === 0 || options.allowBalanceMismatch);
    options.log(
      ok ? "verify passed" : `verify failed (${String(mismatches.length)} balance mismatches)`,
    );
    return { ok, counts, mismatches };
  } finally {
    await close();
  }
}
