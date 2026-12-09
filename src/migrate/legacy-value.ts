/** ==============================================================
 * 🧽 Legacy value readers
 * ---------------------------------------------------------------
 * Parses the bot JSON with every number kept as its source text,
 * and turns its loose values into strict ones: Telegram ids as
 * strings, amounts as 6-place decimal strings, and the four date
 * formats the bot wrote as one Date.
 *
 * HOW TO RUN:
 *   const data = parseLegacyJson(text);
 *   legacyDecimal(new LegacyNumber("7.000000000000001")); // "7"
 *   legacyDate("10/13/2025, 2:31:26 PM", 0);
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { formatDecimal, parseDecimal } from "../money/decimal.js";
import { LegacyNumber } from "./legacy-number.js";

/** Places kept on every legacy amount: the bot's TRX ledger has 6. */
export const LEGACY_DECIMALS = 6;

const NUMBER = /^(-)?(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/;
const SLASH_DATE = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;
const LOCALE_DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4}), (\d{1,2}):(\d{2}):(\d{2})\s?(AM|PM)$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;

/**
 * Parses legacy JSON and replaces every number with a LegacyNumber holding its source digits.
 *
 * @param text - The file contents.
 * @returns The parsed value.
 */
export function parseLegacyJson(text: string): unknown {
  return JSON.parse(text, (_key, value: unknown, context?: { source?: string }) =>
    typeof value === "number" ? new LegacyNumber(context?.source ?? String(value)) : value,
  );
}

/**
 * Tells whether a value is a plain JSON object.
 *
 * @param value - Any parsed value.
 * @returns `true` for a non-null, non-array object.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof LegacyNumber)
  );
}

/**
 * Rewrites a number's source as a plain decimal with no exponent.
 *
 * @param source - Such as `"1.5e-7"` or `"-12"`.
 * @returns The sign and the unsigned plain decimal, or `undefined` when it is not a number.
 */
function plainDecimal(source: string): { negative: boolean; digits: string } | undefined {
  const match = NUMBER.exec(source.trim());
  if (!match) {
    return undefined;
  }
  const whole = match[2] ?? "0";
  const fraction = match[3] ?? "";
  const shift = Number.parseInt(match[4] ?? "0", 10);
  const all = `${whole}${fraction}`;
  const point = whole.length + shift;
  let digits: string;
  if (point <= 0) {
    digits = `0.${"0".repeat(-point)}${all}`;
  } else if (point >= all.length) {
    digits = `${all}${"0".repeat(point - all.length)}`;
  } else {
    digits = `${all.slice(0, point)}.${all.slice(point)}`;
  }
  digits = digits.replace(/^0+(?=\d)/, "");
  return { negative: match[1] === "-", digits };
}

/**
 * Reads a legacy amount as base units, keeping 6 places and dropping the rest toward zero.
 *
 * @param value - A LegacyNumber or a numeric string.
 * @returns The signed amount in base units, or `undefined` when the value is missing or not numeric.
 */
export function legacyBaseUnits(value: unknown): bigint | undefined {
  const source =
    value instanceof LegacyNumber ? value.source : typeof value === "string" ? value : undefined;
  const plain = source === undefined ? undefined : plainDecimal(source);
  if (!plain) {
    return undefined;
  }
  const units = parseDecimal(plain.digits, LEGACY_DECIMALS, "floor");
  return plain.negative ? -units : units;
}

/**
 * Reads a legacy amount as a 6-place decimal string.
 *
 * @param value - A LegacyNumber or a numeric string.
 * @param fallback - What a missing or non-numeric value becomes.
 * @returns Such as `"7"` for `7.000000000000001`.
 */
export function legacyDecimal(value: unknown, fallback: string | null = "0"): string | null {
  const units = legacyBaseUnits(value);
  return units === undefined ? fallback : formatDecimal(units, LEGACY_DECIMALS);
}

/**
 * Reads a small whole number such as a level or a percent.
 *
 * @param value - A LegacyNumber or a numeric string.
 * @returns The integer, or `null` when missing, fractional, or outside the safe range.
 */
export function legacyInt(value: unknown): number | null {
  const source =
    value instanceof LegacyNumber ? value.source : typeof value === "string" ? value : "";
  if (!/^-?\d+$/.test(source)) {
    return null;
  }
  const parsed = Number.parseInt(source, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/**
 * Reads an id or a text field as a string. Numbers keep their digits.
 *
 * @param value - A string, a LegacyNumber, or anything else.
 * @returns The trimmed string, or `null` when missing or empty.
 */
export function legacyString(value: unknown): string | null {
  if (value instanceof LegacyNumber) {
    return value.source;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }
  return null;
}

/**
 * Builds a UTC Date from wall-clock parts written in the bot host's time zone.
 *
 * @param parts - Year, month (1-12), day, hour, minute, second.
 * @param offsetMinutes - The host's offset from UTC, such as 330 for +05:30.
 * @returns The instant.
 */
function wallClock(parts: readonly number[], offsetMinutes: number): Date {
  const [year = 0, month = 1, day = 1, hour = 0, minute = 0, second = 0] = parts;
  return new Date(Date.UTC(year, month - 1, day, hour, minute, second) - offsetMinutes * 60_000);
}

/**
 * Reads any of the bot's date formats: epoch milliseconds, ISO 8601, `YYYY/MM/DD HH:mm:ss`, and
 * `M/D/YYYY, h:mm:ss AM`. The last two carry no zone, so they are read in `offsetMinutes`.
 *
 * @param value - A LegacyNumber or a string.
 * @param offsetMinutes - The bot host's offset from UTC for zone-less formats.
 * @returns The Date, or `null` when missing or unreadable.
 */
export function legacyDate(value: unknown, offsetMinutes: number): Date | null {
  if (value instanceof LegacyNumber) {
    const ms = legacyInt(value);
    return ms === null || ms <= 0 ? null : new Date(ms);
  }
  if (typeof value !== "string") {
    return null;
  }
  const text = value.trim();
  if (/^\d{10,13}$/.test(text)) {
    return legacyDate(new LegacyNumber(text), offsetMinutes);
  }
  if (ISO_DATE.test(text)) {
    const ms = Date.parse(text);
    return Number.isNaN(ms) ? null : new Date(ms);
  }
  const slash = SLASH_DATE.exec(text);
  if (slash) {
    return wallClock(slash.slice(1).map(Number), offsetMinutes);
  }
  const locale = LOCALE_DATE.exec(text);
  if (locale) {
    const [, month, day, year, hour12, minute, second, meridiem] = locale;
    const hour = (Number(hour12) % 12) + (meridiem?.toUpperCase() === "PM" ? 12 : 0);
    return wallClock(
      [Number(year), Number(month), Number(day), hour, Number(minute), Number(second)],
      offsetMinutes,
    );
  }
  return null;
}

/**
 * Copies a parsed value with every LegacyNumber turned into its source string.
 *
 * @param value - Any parsed legacy value.
 * @returns A JSON-safe copy with no JavaScript numbers in it.
 */
export function toPlain(value: unknown): unknown {
  if (value instanceof LegacyNumber) {
    return value.source;
  }
  if (Array.isArray(value)) {
    return value.map(toPlain);
  }
  if (isRecord(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toPlain(item)]));
  }
  return value;
}

/**
 * Parses a UTC offset such as `+05:30` or `-03:00`.
 *
 * @param text - The offset.
 * @returns Minutes east of UTC.
 * @throws When the text is not `±HH:MM`.
 */
export function parseUtcOffset(text: string): number {
  const match = /^([+-])(\d{2}):(\d{2})$/.exec(text);
  if (!match) {
    throw new RangeError(`UTC offset must look like +05:30, got ${JSON.stringify(text)}`);
  }
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}
