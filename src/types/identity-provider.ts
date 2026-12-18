/** ==============================================================
 * 🔗 Identity link provider
 * ---------------------------------------------------------------
 * Authentication providers linked in `com-udawg-auth-db.identityLinks`
 * (ARCHITECTURE.md §3.1).
 *
 * HOW TO RUN:
 *   import type { IdentityProvider } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** External or wallet authentication provider tied to an UpDawg user. */
export type IdentityProvider =
  "tron" | "telegram" | "discord" | "x" | "tronforum" | "oauth" | "email" | "passkey";
