/** ==============================================================
 * 👤 Auth user role
 * ---------------------------------------------------------------
 * Authorization roles stored on `com-udawg-auth-db.users.role`
 * (ARCHITECTURE.md §3.1).
 *
 * HOW TO RUN:
 *   import type { UserRole } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Authorization role for an authenticated UpDawg account. */
export type UserRole = "user" | "moderator" | "superadmin";
