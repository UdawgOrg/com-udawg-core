# 🐶 @udawgorg/core

[![npm](https://img.shields.io/npm/v/@udawgorg/core.svg)](https://www.npmjs.com/package/@udawgorg/core)
[![CI](https://github.com/UdawgOrg/com-udawg-core/actions/workflows/ci.yml/badge.svg)](https://github.com/UdawgOrg/com-udawg-core/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-26-brightgreen.svg)](https://nodejs.org/)

This is the shared TypeScript toolkit of the [UpDawg](https://udawg.com) Proof-of-Reserve ecosystem on TRON. It gives you:

- exact `bigint` maths for TRX and UDAWG amounts;
- TRON address checks and TronLink signature checks;
- the UDAWG v1 price, fee and reward formulas;
- the TRON network table;
- the typed shapes that the UpDawg APIs send.

It makes no network calls, holds no keys, and reads no environment on import. So it runs the same way in a browser, on a server or in a bot.

## 🗂️ Table Of Contents

- [🐶 @udawgorg/core](#-udawgorgcore)
  - [🗂️ Table Of Contents](#️-table-of-contents)
  - [📦 Install](#-install)
  - [🧭 What Is Inside](#-what-is-inside)
  - [💰 Amounts and Units](#-amounts-and-units)
  - [🏷️ TRON Addresses](#️-tron-addresses)
  - [✍️ TronLink Signatures](#️-tronlink-signatures)
  - [⛓️ Networks](#️-networks)
  - [📈 UDAWG v1 Maths](#-udawg-v1-maths)
  - [🧱 UDAWG v2 Preview](#-udawg-v2-preview)
  - [🧾 Shared Types](#-shared-types)
  - [🛡️ Guarantees](#️-guarantees)
  - [🔗 Links](#-links)

## 📦 Install

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/install.png" width="699" alt="Run npm install @udawgorg/core, import from the package, and use it in a browser, on Node 26 or in a bot.">

```bash
npm install @udawgorg/core
```

It is an ES module, and its TypeScript types are included. It needs Node.js 26 or a modern browser bundler.

## 🧭 What Is Inside

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/what-is-inside.png" width="1196" alt="Map of the package: money, addresses, signatures, networks, UDAWG v1 maths, the UDAWG v2 preview and shared types, with their main functions.">

| Area          | Use it to                                                                    |
| :------------ | :--------------------------------------------------------------------------- |
| 💰 Money      | Parse and print TRX and UDAWG amounts without losing a digit.                |
| 🏷️ Addresses  | Check, normalize and convert TRON base58 addresses.                          |
| ✍️ Signatures | Verify a TronLink `signMessageV2` signature, for example for wallet sign-in. |
| ⛓️ Networks   | Pick mainnet, the Shasta testnet or a local node from one setting.           |
| 📈 UDAWG v1   | Quote a buy or a sell, find the fee tier, and work out pending rewards.      |
| 🧱 UDAWG v2   | Preview the v2 formulas. UDAWG v2 is not deployed yet.                       |
| 🧾 Types      | Type the JSON that the UpDawg APIs send.                                     |

## 💰 Amounts and Units

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/amounts-and-units.png" width="938" alt="toSun turns 12.5 TRX into 12500000n sun and fromSun turns it back. toUdawgBase and fromUdawgBase do the same for 1000 UDAWG and 1000000000n base units.">

Every amount is a `bigint`. UDAWG balances reach about 2.4 × 10²⁶ base units, far past what a JavaScript `number` can hold, so this package never uses one. `Sun` (TRX) and `UdawgBase` (UDAWG) are separate branded types, so the compiler stops you from passing one where the other belongs. Both have 6 decimals.

```ts
import { fromSun, fromUdawgBase, toSun, toUdawgBase } from "@udawgorg/core";

const price = toSun("12.5"); // 12_500_000n
fromSun(price); // "12.5"

const balance = toUdawgBase("1000"); // 1_000_000_000n
fromUdawgBase(balance); // "1000"

toSun("0.0000001"); // throws: more than 6 decimals
toSun("0.0000001", "floor"); // 0n
```

When you store or send an amount as JSON, send it as a decimal string: either the output of `fromSun` or `fromUdawgBase`, or the raw `bigint` written out with `toString()`.

## 🏷️ TRON Addresses

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/tron-addresses.png" width="1013" alt="User input goes through isTronAddress. A valid address goes on to normalizeTronAddress and tronAddressToHex, and an invalid one is rejected.">

```ts
import { isTronAddress, normalizeTronAddress, tronAddressToHex } from "@udawgorg/core";

isTronAddress("TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k"); // true
isTronAddress("TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3K"); // false: the checksum fails

const address = normalizeTronAddress(" TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k ");
tronAddressToHex(address); // "41…" (21 bytes, hex)
```

`isTronAddress` checks the base58 alphabet, the `0x41` prefix and the checksum.

## ✍️ TronLink Signatures

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/tronlink-signatures.png" width="837" alt="Sign-in sequence: your app gets a one-time message from your server, TronLink signs it, and your server checks the signature with verifyMessageV2.">

```ts
import { verifyMessageV2 } from "@udawgorg/core";

const ok = verifyMessageV2(message, signature, address);
if (!ok) throw new Error("the signature does not match the wallet");
```

It follows TronLink's `signMessageV2` format: the `"\x19TRON Signed Message:\n"` prefix, then the message length. For a bad address or a bad signature it returns `false` instead of throwing. Make each message one-time, so that an old signature cannot be replayed.

## ⛓️ Networks

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/networks.png" width="990" alt="resolveTronNetwork reads TRON_NETWORK and returns mainnet, shasta or the local node. A blank or unknown value throws.">

| Network   | Full node                        | Chain id     | UDAWG v1                             | Explorer                      |
| :-------- | :------------------------------- | :----------- | :----------------------------------- | :---------------------------- |
| `mainnet` | `https://api.trongrid.io`        | `0x2b6653dc` | `TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k` | `https://tronscan.org`        |
| `shasta`  | `https://api.shasta.trongrid.io` | `0x94a9059e` | `TBLUAJ22D6TagPUXjqi5UmqEYx9RdfkiAX` | `https://shasta.tronscan.org` |
| `local`   | `http://localhost:8090`          | none         | from `UDAWG_V1_ADDRESS`              | none                          |

```ts
import { resolveTronNetwork, TRON_NETWORKS } from "@udawgorg/core";

const network = resolveTronNetwork(process.env); // reads TRON_NETWORK
network.fullHost; // "https://api.shasta.trongrid.io" when TRON_NETWORK=shasta
network.udawgV1Address; // the UDAWG v1 copy on that network

TRON_NETWORKS.mainnet.explorer; // "https://tronscan.org"
```

`resolveTronNetwork` never falls back to mainnet. A blank or unknown `TRON_NETWORK` throws, so a test build can never read or write mainnet by mistake. Two other variables change the result:

- `TRON_FULL_NODE_URL` overrides the full node.
- `UDAWG_V1_ADDRESS` sets the token address on a local node.

You can pass any object of strings, not only `process.env`.

## 📈 UDAWG v1 Maths

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/udawg-v1-maths.png" width="704" alt="The on-chain reserve and total supply make a UdawgV1State, which feeds quoteBuy, quoteSell and priceSunPerTrillion. The reserve alone gives udawgV1FeeTier.">

UDAWG v1 (`TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k`) is a live, immutable TRC-20 token, and the TRX it holds backs its price. These functions repeat the contract's integer maths, so a quote matches what the contract will do. Read the state from the chain yourself, for example with [`@udawgorg/contracts`](https://www.npmjs.com/package/@udawgorg/contracts).

```ts
import { quoteBuy, quoteSell, sun, toSun, udawgBase, udawgV1FeeTier } from "@udawgorg/core";

const reserveSun = sun(reserveFromChain);
const state = {
  reserveSun,
  totalSupplyBase: udawgBase(totalSupplyFromChain),
  ...udawgV1FeeTier(reserveSun),
};

const buy = quoteBuy(state, toSun("100")); // buyerBase, feeBase, bonusBase…
const sell = quoteSell(state, buy.buyerBase); // trxOutSun, feeBase…
```

The fee tier follows the reserve. Below 1 TRX, buying costs 1% and selling costs 10%. Above 1,000,000,000 TRX, the fees fall to 0.09% and 0.9%. For holder rewards, use `udawgV1PendingReward`, `udawgV1ExchangeValue` and `udawgV1SupplyAfterClaim`.

## 🧱 UDAWG v2 Preview

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/udawg-v2-preview.png" width="498" alt="The UDAWG v2 functions: trade quotes, staking and rental maths, and rewards. UDAWG v2 is not deployed.">

```ts
import { fromUdawgBase, quoteV2Buy, toSun, toUdawgBase } from "@udawgorg/core";

const state = {
  liquidSun: toSun("1000"),
  frozenSun: toSun("4000"),
  unfreezingSun: toSun("0"),
  totalSupplyBase: toUdawgBase("5000000"),
  taxBps: 10n, // 0.1%
};
const { tokensOutBase } = quoteV2Buy(state, toSun("100"));
fromUdawgBase(tokensOutBase); // "99900"
```

The UDAWG v2 formulas ship before the contract does, so you can build and test apps against them now. UDAWG v2 has no address yet, and `UDAWG_V2` names none. Treat these functions as a preview until a release of this package says v2 is live.

## 🧾 Shared Types

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/shared-types.png" width="676" alt="A UserDto has many IdentityLinkDto and PointLedgerDto records. ReserveSnapshotDto stands alone and holds decimal strings.">

```ts
import { isUserRole, USER_ROLES, type UserDto } from "@udawgorg/core";

const canModerate = (user: UserDto) => user.role !== "user" && user.status === "active";

isUserRole("superadmin"); // true
isUserRole("owner"); // false
USER_ROLES; // ["user", "moderator", "superadmin"]
```

The `*Dto` types are the JSON shapes that the UpDawg services send. They include `UserDto`, `UserInfoDto`, `IdentityLinkDto`, `ActivityDto`, `PointLedgerDto`, `ReserveSnapshotDto`, `AdminAuditLogDto` and `LegacyUserDto`. Amounts inside them are decimal strings.

Each union type also comes with a list and a guard, so you can check input at runtime. For example, `USER_ROLES` lists the roles, and `isUserRole` tests a value.

`DATABASES` and `MONGO_USERS` hold the UpDawg MongoDB names.

## 🛡️ Guarantees

<img src="https://raw.githubusercontent.com/UdawgOrg/com-udawg-core/main/.github/readme/guarantees.png" width="464" alt="The package makes no network calls, holds no keys, reads no environment on import, and uses bigint for every amount.">

- It never calls a node or an API. You fetch the data, and it does the maths.
- It never holds or asks for a private key. Signing stays in the user's wallet.
- It reads the environment only when you call `resolveTronNetwork`, and only from the object you pass.
- Every amount is a `bigint`, and every formula rounds the same way the contract does.

## 🔗 Links

- 🐶 [UpDawg](https://udawg.com)
- 📦 [@udawgorg/contracts](https://www.npmjs.com/package/@udawgorg/contracts): typed ABIs, the address book and transaction builders
- 🤝 [Contributing](https://github.com/UdawgOrg/com-udawg-core/blob/main/.github/CONTRIBUTING.md)
- 🔒 [Security](https://github.com/UdawgOrg/com-udawg-core/blob/main/.github/SECURITY.md)
- 📄 [License](LICENSE) (Apache-2.0)
