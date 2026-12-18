/** ==============================================================
 * 👤 Shared auth user DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-auth-db.users` shared across auth,
 * API, and frontend surfaces (ARCHITECTURE.md §3.1).
 *
 * HOW TO RUN:
 *   import type { UserDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { TronAddress } from "./tron-address.js";
import type { UserRole } from "./user-role.js";
import type { UserStatus } from "./user-status.js";

/** Transport DTO representing an UpDawg account in `com-udawg-auth-db.users`. */
export interface UserDto {
  /** Stringified MongoDB ObjectId (`_id`). */
  readonly id: string;
  /** Unique public handle when set. */
  readonly handle?: string | null;
  /** Checked TRON mainnet address (`T…`), when a wallet is linked. */
  readonly primaryAddress: TronAddress | null;
  /** Linked Telegram numeric user id string, when linked. */
  readonly telegramUserId?: string | null;
  /** Display name, when available. */
  readonly name: string | null;
  /** Account authorization role. */
  readonly role: UserRole;
  /** Moderation status (`active` or `banned`). */
  readonly status: UserStatus;
  /** ISO-8601 timestamp when the user originally joined (or migrated). */
  readonly joinedAt: string;
  /** ISO-8601 document creation timestamp. */
  readonly createdAt: string;
  /** ISO-8601 last modification timestamp. */
  readonly updatedAt: string;
}
