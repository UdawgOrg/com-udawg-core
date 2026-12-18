/** ==============================================================
 * 🎟️ Platform activity entry role
 * ---------------------------------------------------------------
 * Participation role stored on `com-udawg-api-db.activityEntries.role`
 * (ARCHITECTURE.md §3.2).
 *
 * HOW TO RUN:
 *   import type { ActivityEntryRole } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Participant or ledger leg role inside `com-udawg-api-db.activityEntries`. */
export type ActivityEntryRole = "join" | "sponsor" | "leg";
