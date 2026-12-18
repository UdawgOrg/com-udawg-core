/** ==============================================================
 * ⭐ Platform point currency
 * ---------------------------------------------------------------
 * Point currency key stored on `com-udawg-api-db.pointLedger.currency`
 * (ARCHITECTURE.md §3.2).
 *
 * HOW TO RUN:
 *   import type { PointCurrency } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Live platform reputation or experience unit in `com-udawg-api-db.pointLedger`. */
export type PointCurrency = "rp" | "xp";
