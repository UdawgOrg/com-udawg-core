/** ==============================================================
 * 🏷️ TRON addresses
 * ---------------------------------------------------------------
 * Checks and normalizes TRON mainnet addresses. Accepts the base58
 * form (`T…`), the 21-byte hex form (`41…`), and the 20-byte EVM
 * form (`0x…`), and always returns the checked base58 form.
 *
 * HOW TO RUN:
 *   import { isTronAddress, normalizeTronAddress } from "@udawgorg/core";
 *   isTronAddress("TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k"); // true
 *   normalizeTronAddress(" 0x…40 hex digits… "); // the base58 form
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { createBase58check } from "@scure/base";
import type { TronAddress } from "../types/tron-address.js";

/** First byte of every TRON mainnet address. */
export const TRON_ADDRESS_PREFIX = 0x41;

const base58check = createBase58check(sha256);
const BASE58 = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;
const HEX21 = /^41[0-9a-fA-F]{40}$/;
const EVM20 = /^0x[0-9a-fA-F]{40}$/;

/**
 * Decodes any supported address form into its 21 payload bytes, or `undefined`.
 *
 * @param input - A base58, `41…` hex, or `0x…` address.
 * @returns The 21 bytes starting with `0x41`, or `undefined` when invalid.
 */
function decode(input: string): Uint8Array | undefined {
  const value = input.trim();
  if (BASE58.test(value)) {
    try {
      const bytes = base58check.decode(value);
      return bytes.length === 21 && bytes[0] === TRON_ADDRESS_PREFIX ? bytes : undefined;
    } catch {
      return undefined;
    }
  }
  if (HEX21.test(value)) {
    return hexToBytes(value);
  }
  if (EVM20.test(value)) {
    return hexToBytes(`41${value.slice(2)}`);
  }
  return undefined;
}

/**
 * Tells whether a string is a valid TRON mainnet address in any supported form.
 *
 * @param input - A base58, `41…` hex, or `0x…` address.
 * @returns `true` when it decodes to 21 bytes with the `0x41` prefix and a valid checksum.
 */
export function isTronAddress(input: string): boolean {
  return decode(input) !== undefined;
}

/**
 * Returns the checked base58 form of a TRON address.
 *
 * @param input - A base58, `41…` hex, or `0x…` address. Surrounding spaces are ignored.
 * @returns The base58 address.
 * @throws When the input is not a valid TRON mainnet address.
 */
export function normalizeTronAddress(input: string): TronAddress {
  const bytes = decode(input);
  if (!bytes) {
    throw new RangeError(`not a TRON address: ${JSON.stringify(input)}`);
  }
  return base58check.encode(bytes) as TronAddress;
}

/**
 * Encodes 21 address bytes (`0x41` + 20) as base58.
 *
 * @param bytes - The 21 address bytes.
 * @returns The base58 address.
 * @throws When the bytes are not 21 long or lack the `0x41` prefix.
 */
export function tronAddressFromBytes(bytes: Uint8Array): TronAddress {
  if (bytes.length !== 21 || bytes[0] !== TRON_ADDRESS_PREFIX) {
    throw new RangeError("a TRON address is 21 bytes starting with 0x41");
  }
  return base58check.encode(bytes) as TronAddress;
}

/**
 * Returns the lower-case 21-byte hex form (`41…`) of a TRON address.
 *
 * @param input - A base58, `41…` hex, or `0x…` address.
 * @returns 42 lower-case hex digits starting with `41`.
 * @throws When the input is not a valid TRON mainnet address.
 */
export function tronAddressToHex(input: string): string {
  const bytes = decode(input);
  if (!bytes) {
    throw new RangeError(`not a TRON address: ${JSON.stringify(input)}`);
  }
  return bytesToHex(bytes);
}
