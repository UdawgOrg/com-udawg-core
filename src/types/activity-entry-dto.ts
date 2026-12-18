/** ==============================================================
 * 🎟️ Shared platform activity entry DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-api-db.activityEntries`
 * (ARCHITECTURE.md §3.2). Amounts stay decimal strings.
 *
 * HOW TO RUN:
 *   import type { ActivityEntryDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { ActivityEntryRole } from "./activity-entry-role.js";

/** Transport DTO representing a participation or transfer leg inside an activity. */
export interface ActivityEntryDto {
  /** Stringified MongoDB ObjectId (`_id`). */
  readonly id: string;
  /** Parent activity ObjectId string. */
  readonly activityId: string;
  /** Participating user ObjectId string. */
  readonly userId: string;
  /** Entry role (`join`, `sponsor`, or `leg`). */
  readonly role: ActivityEntryRole;
  /** Contribution or leg amount as a decimal string (D14). */
  readonly amount: string;
  /** ISO-8601 creation timestamp. */
  readonly createdAt: string;
}
