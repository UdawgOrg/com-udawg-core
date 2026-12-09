/** ==============================================================
 * 🔢 Decimal strings
 * ---------------------------------------------------------------
 * Parses and formats non-negative decimal strings as integer base
 * units with `bigint` only. A JavaScript number never takes part.
 * Internal: the public helpers are `toSun` and `toUdawgBase`.
 *
 * HOW TO RUN:
 *   parseDecimal("1.5", 6); // 1500000n
 *   formatDecimal(1500000n, 6); // "1.5"
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

const DECIMAL = /^(\d+)(?:\.(\d+))?$/;

/**
 * Parses a non-negative decimal string into base units.
 *
 * @param value - Digits with an optional fraction, such as `"12.345"`. No sign, exponent, or spaces.
 * @param decimals - Base-unit places, such as `6`.
 * @param rounding - `"exact"` throws when the fraction has more places; `"floor"` drops them.
 * @returns The amount in base units.
 * @throws When the string is not a plain decimal, or has extra places under `"exact"`.
 */
export function parseDecimal(
  value: string,
  decimals: number,
  rounding: "exact" | "floor" = "exact",
): bigint {
  const match = DECIMAL.exec(value);
  if (!match) {
    throw new RangeError(`not a decimal amount: ${JSON.stringify(value)}`);
  }
  const whole = match[1] ?? "0";
  const fraction = match[2] ?? "";
  const extra = fraction.slice(decimals);
  if (rounding === "exact" && /[1-9]/.test(extra)) {
    throw new RangeError(`more than ${String(decimals)} decimal places: ${value}`);
  }
  const kept = fraction.slice(0, decimals).padEnd(decimals, "0");
  return BigInt(whole) * 10n ** BigInt(decimals) + BigInt(kept === "" ? "0" : kept);
}

/**
 * Formats base units as the shortest decimal string, with a leading `-` when negative.
 *
 * @param value - The amount in base units.
 * @param decimals - Base-unit places, such as `6`.
 * @returns A decimal string with no trailing zeros, such as `"1.5"` or `"0"`.
 */
export function formatDecimal(value: bigint, decimals: number): string {
  const negative = value < 0n;
  const abs = negative ? -value : value;
  const scale = 10n ** BigInt(decimals);
  const whole = abs / scale;
  const fraction = (abs % scale).toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole.toString()}${fraction ? `.${fraction}` : ""}`;
}
