/** ==============================================================
 * 🚩 MigrationIssue
 * ---------------------------------------------------------------
 * One line of the dry-run report: a record that is skipped, kept
 * out of the auth link, or archived with a warning.
 *
 * HOW TO RUN:
 *   import type { MigrationIssue } from "./migration-issue.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * A record the sanitizer could not take as it is.
 */
export interface MigrationIssue {
  /** The legacy file, such as `users.json`. */
  readonly file: string;
  /** The record key or id inside that file. */
  readonly key: string;
  /** `reject`: not loaded or not linked. `warning`: archived as is, flagged for review. */
  readonly level: "reject" | "warning";
  /** A short stable code, such as `duplicate-tron-wallet`. */
  readonly reason: string;
  /** A human sentence with the detail. */
  readonly detail: string;
}
