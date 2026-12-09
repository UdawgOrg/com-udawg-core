/** ==============================================================
 * 🔢 LegacyNumber
 * ---------------------------------------------------------------
 * A number from the legacy bot JSON, kept as the exact digits in
 * the file. The bot wrote balances as JavaScript floats, so the
 * migration never lets them pass through a `number`.
 *
 * HOW TO RUN:
 *   new LegacyNumber("7.000000000000001").source;
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * The source text of one JSON number, such as `"12.5"` or `"1e-7"`.
 */
export class LegacyNumber {
  /**
   * @param source - The number exactly as written in the JSON file.
   */
  public constructor(public readonly source: string) {}

  /**
   * @returns The source text, so a LegacyNumber serializes as a string.
   */
  public toJSON(): string {
    return this.source;
  }
}
