/** ==============================================================
 * 🪪 Shared OIDC /userinfo DTO
 * ---------------------------------------------------------------
 * Public identity claims returned by Sign in with Udawg `/userinfo`
 * (ARCHITECTURE.md D9).
 *
 * HOW TO RUN:
 *   import type { UserInfoDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { IdentityProvider } from "./identity-provider.js";
import type { TronAddress } from "./tron-address.js";
import type { UserRole } from "./user-role.js";

/** OIDC `/userinfo` payload exposed by `com-udawg-auth`. */
export interface UserInfoDto {
  /** Subject identifier (`com-udawg-auth-db.users._id` string). */
  readonly sub: string;
  /** User's primary checked TRON mainnet address, when linked. */
  readonly primaryAddress: TronAddress | null;
  /** User's linked display name, when available. */
  readonly name: string | null;
  /** User's authorization role. */
  readonly role: UserRole;
  /** Linked authentication providers attached to the account. */
  readonly providers: readonly IdentityProvider[];
}
