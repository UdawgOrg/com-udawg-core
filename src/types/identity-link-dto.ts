/** ==============================================================
 * 🔗 Shared identity link DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-auth-db.identityLinks`
 * (ARCHITECTURE.md §3.1).
 *
 * HOW TO RUN:
 *   import type { IdentityLinkDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { IdentityProvider } from "./identity-provider.js";

/** Transport DTO representing one linked external identity on an UpDawg user. */
export interface IdentityLinkDto {
  /** Stringified MongoDB ObjectId (`_id`). */
  readonly id: string;
  /** Owning user's stringified ObjectId (`userId`). */
  readonly userId: string;
  /** Authentication provider key (`tron`, `telegram`, `discord`, etc.). */
  readonly provider: IdentityProvider;
  /** Provider-scoped unique account identifier or checked TRON address. */
  readonly providerId: string;
  /** ISO-8601 timestamp when the identity link was attached. */
  readonly linkedAt: string;
}
