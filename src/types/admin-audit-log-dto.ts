/** ==============================================================
 * 🛡️ Shared admin audit log DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-api-db.adminAuditLogs`
 * (ARCHITECTURE.md §3.2).
 *
 * HOW TO RUN:
 *   import type { AdminAuditLogDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Transport DTO representing an immutable moderator/superadmin action record. */
export interface AdminAuditLogDto {
  /** Stringified MongoDB ObjectId (`_id`). */
  readonly id: string;
  /** Acting admin user ObjectId string. */
  readonly actorId: string;
  /** Affected target user ObjectId string, when user-scoped. */
  readonly targetUserId?: string | null;
  /** Structured action identifier (e.g. `user.ban`, `role.grant`). */
  readonly action: string;
  /** JSON-serialized before/after state diff string. */
  readonly diff: string;
  /** ISO-8601 audit entry timestamp. */
  readonly createdAt: string;
}
