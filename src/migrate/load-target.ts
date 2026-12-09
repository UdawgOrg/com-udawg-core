/** ==============================================================
 * 🎯 LoadTarget
 * ---------------------------------------------------------------
 * The few database operations the load and the verify step need.
 * MongoDB implements it in `mongo-target.ts`; the tests use an
 * in-memory one, so the load logic is tested without a server.
 *
 * HOW TO RUN:
 *   import type { LoadTarget } from "./load-target.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Where the migration writes, as database and collection names.
 */
export interface LoadTarget {
  /** Whether the server runs transactions (a replica set member). */
  supportsTransactions(): Promise<boolean>;
  /** Counts documents, optionally matching an equality or `$in` filter. */
  count(db: string, collection: string, filter?: Record<string, unknown>): Promise<number>;
  /** Inserts documents in order and fails on the first error. */
  insert(db: string, collection: string, docs: readonly Record<string, unknown>[]): Promise<void>;
  /** Deletes documents by `_id`. Missing ids are ignored. */
  remove(db: string, collection: string, ids: readonly unknown[]): Promise<void>;
  /** Runs `work` in one transaction: every write commits, or none does. */
  inTransaction(work: (target: LoadTarget) => Promise<void>): Promise<void>;
  /** Creates a new document id for an auth row. */
  newId(): unknown;
}
