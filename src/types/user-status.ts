/** ==============================================================
 * 👤 Auth user status
 * ---------------------------------------------------------------
 * Moderation status stored on `com-udawg-auth-db.users.status`
 * (ARCHITECTURE.md §3.1).
 *
 * HOW TO RUN:
 *   import type { UserStatus } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Account status enforced across web, API, and bot surfaces. */
export type UserStatus = "active" | "banned";
