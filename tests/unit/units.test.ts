/** ==============================================================
 * 🧪 TRX and UDAWG units
 * ---------------------------------------------------------------
 * toSun / fromSun and toUdawgBase / fromUdawgBase round-trip with
 * bigint precision, reject bad input, and floor only on request.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  fromSun,
  fromUdawgBase,
  sun,
  SUN_PER_TRX,
  toSun,
  toUdawgBase,
  UDAWG_BASE_PER_UDAWG,
} from "../../src/index.js";

describe("toSun and fromSun", () => {
  it("parses whole and fractional TRX into sun", () => {
    expect(toSun("0")).toBe(0n);
    expect(toSun("1")).toBe(SUN_PER_TRX);
    expect(toSun("12.5")).toBe(12_500_000n);
    expect(toSun("0.000001")).toBe(1n);
    expect(toSun("35345.123456")).toBe(35_345_123_456n);
  });

  it("formats sun as the shortest TRX string", () => {
    expect(fromSun(sun(0n))).toBe("0");
    expect(fromSun(sun(12_500_000n))).toBe("12.5");
    expect(fromSun(sun(1n))).toBe("0.000001");
    expect(fromSun(sun(-1_500_000n))).toBe("-1.5");
  });

  it("rejects anything that is not a plain non-negative decimal", () => {
    for (const bad of ["", "-1", "+1", "1e6", "1.", ".5", " 1", "1,000", "NaN", "0x10"]) {
      expect(() => toSun(bad)).toThrow(RangeError);
    }
  });

  it("throws past 6 places unless asked to floor", () => {
    expect(() => toSun("1.0000019")).toThrow(/more than 6 decimal places/);
    expect(toSun("1.0000019", "floor")).toBe(1_000_001n);
    expect(toSun("1.0000000")).toBe(1_000_000n);
  });
});

describe("toUdawgBase and fromUdawgBase", () => {
  it("keeps full precision far above Number.MAX_SAFE_INTEGER", () => {
    const supply = "237000000000000000000.123456";
    const base = toUdawgBase(supply);
    expect(base).toBe(237_000_000_000_000_000_000_123_456n);
    expect(base > BigInt(Number.MAX_SAFE_INTEGER) * 10n ** 10n).toBe(true);
    expect(fromUdawgBase(base)).toBe(supply);
  });

  it("uses 10^6 base units per UDAWG", () => {
    expect(toUdawgBase("21000000")).toBe(21_000_000n * UDAWG_BASE_PER_UDAWG);
  });

  it("round-trips every place count", () => {
    for (const value of ["1", "1.1", "1.01", "1.001", "1.0001", "1.00001", "1.000001"]) {
      expect(fromUdawgBase(toUdawgBase(value))).toBe(value);
    }
  });
});
