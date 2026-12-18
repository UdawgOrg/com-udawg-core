/** ==============================================================
 * 🧺 SanitizedLegacy
 * ---------------------------------------------------------------
 * What the dry-run produces and the execute step loads: the seven
 * `com-udawg-legacy-bot-db` collections, the auth rows for linked wallets, and the
 * report of everything that was rejected or flagged.
 *
 * HOW TO RUN:
 *   import type { SanitizedLegacy } from "./sanitized-legacy.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { MigrationIssue } from "./migration-issue.js";

/**
 * The cleaned legacy data. Every amount is a decimal string; no JavaScript number holds money.
 */
export interface SanitizedLegacy {
  /** Documents per `com-udawg-legacy-bot-db` collection, keyed by collection name. Each has a string `_id`. */
  readonly collections: {
    readonly users: Record<string, unknown>[];
    readonly statement: Record<string, unknown>[];
    readonly boosterRecords: Record<string, unknown>[];
    readonly lotteries: Record<string, unknown>[];
    readonly tweets: Record<string, unknown>[];
    readonly groups: Record<string, unknown>[];
    readonly settings: Record<string, unknown>[];
  };
  /** One entry per legacy user whose wallet is valid and unique: the auth user and its two links. */
  readonly authLinks: readonly {
    readonly telegramUserId: string;
    readonly tronAddress: string;
    readonly name: string | null;
    readonly joinedAt: Date | null;
  }[];
  /** Rejected and flagged records. */
  readonly issues: MigrationIssue[];
}
