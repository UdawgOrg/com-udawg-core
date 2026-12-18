/** ==============================================================
 * 📜 Shared legacy bot user DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-legacy-bot-db.users` read-only archive
 * rows (ARCHITECTURE.md §3.4). All balances stay decimal strings.
 *
 * HOW TO RUN:
 *   import type { LegacyUserDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Read-only archive DTO for a migrated Telegram game-bot user record. */
export interface LegacyUserDto {
  /** Telegram numeric user id string (primary archive key). */
  readonly telegramUserId: string;
  /** Archived display name or handle, when present. */
  readonly name: string | null;
  /** Historical RP balance as a decimal string (never floats). */
  readonly rp: string;
  /** Historical XP balance as a decimal string (never floats). */
  readonly xp: string;
  /** Archived integer level at snapshot freeze. */
  readonly level: number;
  /** Archived X / Twitter handle, when set. */
  readonly twitter?: string | null;
  /** Archived TRON mainnet wallet address, when linked or valid. */
  readonly tronWallet?: string | null;
  /** Archived TRON Forum handle, when set. */
  readonly tronForum?: string | null;
  /** Telegram user id string of the referring user, when set. */
  readonly referredBy?: string | null;
  /** Claimable imported TRX bot-wallet balance as a decimal string (D14). */
  readonly botWalletBalanceTRX: string;
  /** Historical cumulative TRX deposits as a decimal string. */
  readonly depositsTrx: string;
  /** Historical cumulative TRX withdrawals as a decimal string. */
  readonly withdrawTrx: string;
  /** ISO-8601 join timestamp, when recorded. */
  readonly joinedAt?: string | null;
  /** ISO-8601 last modification timestamp, when recorded. */
  readonly updatedAt?: string | null;
}
