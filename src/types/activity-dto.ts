/** ==============================================================
 * 🎯 Shared platform activity DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-api-db.activities`
 * (ARCHITECTURE.md §3.2). Monetary values stay decimal strings.
 *
 * HOW TO RUN:
 *   import type { ActivityDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { ActivityChannel } from "./activity-channel.js";
import type { ActivityKind } from "./activity-kind.js";

/** Transport DTO representing an activity (`event`, `lottery`, or `transfer`). */
export interface ActivityDto {
  /** Stringified MongoDB ObjectId (`_id`). */
  readonly id: string;
  /** Activity category (`event`, `lottery`, or `transfer`). */
  readonly kind: ActivityKind;
  /** Originating surface (`web`, `telegram`, or `discord`). */
  readonly channel: ActivityChannel;
  /** Creator account id string (`com-udawg-auth-db.users._id`). */
  readonly creatorUserId: string;
  /** Workflow status (e.g. `open`, `closed`, `settled`). */
  readonly status: string;
  /** Human-readable activity title. */
  readonly title: string;
  /** Asset symbol involved, if applicable (`TRX`, `UDAWG`, `UDAWGv2`). */
  readonly asset?: string | null;
  /** Monetary amount as a non-floating decimal string (D14). */
  readonly amount?: string | null;
  /** Entry fee as a decimal string, for lotteries or paid events. */
  readonly entryFee?: string | null;
  /** Winner prize share integer percentage (`0`–`100`), when set. */
  readonly prizeSharePercent?: number | null;
  /** Platform fee share integer percentage (`0`–`100`), when set. */
  readonly botSharePercent?: number | null;
  /** Sender user id string for `transfer` activities. */
  readonly fromUserId?: string | null;
  /** Recipient user id string for `transfer` activities. */
  readonly toUserId?: string | null;
  /** ISO-8601 opening timestamp, when scheduled. */
  readonly opensAt?: string | null;
  /** ISO-8601 closing timestamp, when scheduled. */
  readonly closesAt?: string | null;
}
