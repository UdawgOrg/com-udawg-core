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

> 🤝 Want to help build it? See [CONTRIBUTING](https://github.com/UdawgOrg/com-udawg-core/blob/main/.github/CONTRIBUTING.md).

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

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  npm["📦 npm install @udawgorg/core"] --> esm["🧩 import from '@udawgorg/core'"] --> run["🚀 browser · Node 26 · bot"]
  classDef violet fill:#6d28d9,stroke:#4c1d95,color:#ffffff
  classDef sky fill:#38bdf8,stroke:#0369a1,color:#0c1a2b
  classDef green fill:#22c55e,stroke:#15803d,color:#052e16
  class npm violet
  class esm sky
  class run green
```

```bash
npm install @udawgorg/core
```

It is an ES module, and its TypeScript types are included. It needs Node.js 26 or a modern browser bundler.

## 🧭 What Is Inside

```mermaid
%%{init: {"theme": "base"}}%%
mindmap
  root((🐶 @udawgorg/core))
    💰 Money
      toSun / fromSun
      toUdawgBase / fromUdawgBase
    🏷️ Addresses
      isTronAddress
      normalizeTronAddress
      tronAddressToHex
    ✍️ Signatures
      verifyMessageV2
      recoverMessageV2Address
    ⛓️ Networks
      TRON_NETWORKS
      resolveTronNetwork
    📈 UDAWG v1
      quoteBuy / quoteSell
      udawgV1FeeTier
      udawgV1PendingReward
    🧱 UDAWG v2 preview
      quoteV2Buy / quoteV2Sell
      udawgV2StakeEarned
    🧾 Types
      UserDto · ActivityDto
      ReserveSnapshotDto
      DATABASES
```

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

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  t1["✍️ '12.5' TRX"] -- "toSun" --> s1["🔢 12500000n sun"] -- "fromSun" --> t2["🖨️ '12.5'"]
  u1["✍️ '1000' UDAWG"] -- "toUdawgBase" --> b1["🔢 1000000000n base"] -- "fromUdawgBase" --> u2["🖨️ '1000'"]
  classDef amber fill:#f59e0b,stroke:#b45309,color:#1c1917
  classDef green fill:#22c55e,stroke:#15803d,color:#052e16
  class t1,u1,t2,u2 amber
  class s1,b1 green
```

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

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  input["⌨️ user input"] --> check{"isTronAddress?"}
  check -- "yes" --> norm["🏷️ normalizeTronAddress"] --> hex["🔣 tronAddressToHex → 41…"]
  check -- "no" --> reject["⛔ reject"]
  classDef sky fill:#38bdf8,stroke:#0369a1,color:#0c1a2b
  classDef green fill:#22c55e,stroke:#15803d,color:#052e16
  classDef red fill:#ef4444,stroke:#b91c1c,color:#ffffff
  class input,check sky
  class norm,hex green
  class reject red
```

```ts
import { isTronAddress, normalizeTronAddress, tronAddressToHex } from "@udawgorg/core";

isTronAddress("TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k"); // true
isTronAddress("TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3K"); // false: the checksum fails

const address = normalizeTronAddress(" TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k ");
tronAddressToHex(address); // "41…" (21 bytes, hex)
```

`isTronAddress` checks the base58 alphabet, the `0x41` prefix and the checksum.

## ✍️ TronLink Signatures

```mermaid
%%{init: {"theme": "base"}}%%
sequenceDiagram
  autonumber
  participant App as 🖥️ Your app
  participant TL as 👛 TronLink
  participant Srv as 🛡️ Your server
  App->>Srv: ask for a one-time message
  Srv-->>App: "Sign in to example.com: 9f2c…"
  App->>TL: signMessageV2(message)
  TL-->>App: signature
  App->>Srv: address + signature
  Srv->>Srv: verifyMessageV2(message, signature, address)
  Srv-->>App: ✅ signed in, or ⛔ refused
```

```ts
import { verifyMessageV2 } from "@udawgorg/core";

const ok = verifyMessageV2(message, signature, address);
if (!ok) throw new Error("the signature does not match the wallet");
```

It follows TronLink's `signMessageV2` format: the `"\x19TRON Signed Message:\n"` prefix, then the message length. For a bad address or a bad signature it returns `false` instead of throwing. Make each message one-time, so that an old signature cannot be replayed.

## ⛓️ Networks

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  env["⚙️ TRON_NETWORK"] --> resolve["⛓️ resolveTronNetwork(process.env)"]
  resolve --> main["🌐 mainnet"]
  resolve --> shasta["🧪 shasta"]
  resolve --> local["💻 local node"]
  resolve -. "blank or unknown" .-> fail["⛔ throws"]
  classDef violet fill:#6d28d9,stroke:#4c1d95,color:#ffffff
  classDef green fill:#22c55e,stroke:#15803d,color:#052e16
  classDef amber fill:#f59e0b,stroke:#b45309,color:#1c1917
  classDef red fill:#ef4444,stroke:#b91c1c,color:#ffffff
  class env,resolve violet
  class main green
  class shasta,local amber
  class fail red
```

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

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  chain["⛓️ reserve() · totalSupply()"] --> state["🧾 UdawgV1State"]
  state --> buy["🟢 quoteBuy(state, trxInSun)"]
  state --> sell["🔴 quoteSell(state, udawgInBase)"]
  state --> price["🏷️ priceSunPerTrillion"]
  reserve["🏦 reserve in sun"] --> tier["📊 udawgV1FeeTier"]
  classDef sky fill:#38bdf8,stroke:#0369a1,color:#0c1a2b
  classDef green fill:#22c55e,stroke:#15803d,color:#052e16
  classDef red fill:#ef4444,stroke:#b91c1c,color:#ffffff
  classDef amber fill:#f59e0b,stroke:#b45309,color:#1c1917
  class chain,state,reserve sky
  class buy,price green
  class sell red
  class tier amber
```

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

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  v2["🧱 UDAWG v2 (not deployed)"] --> q["💱 quoteV2Buy · quoteV2Sell · quoteV2Transfer"]
  v2 --> s["🔒 udawgV2StakeEarned · udawgV2RentCost"]
  v2 --> r["🎁 udawgV2EarnedSun"]
  classDef lilac fill:#a78bfa,stroke:#6d28d9,color:#1e1b4b
  class v2,q,s,r lilac
```

The UDAWG v2 formulas ship before the contract does, so you can build and test apps against them now. UDAWG v2 has no address yet, and `UDAWG_V2` names none. Treat these functions as a preview until a release of this package says v2 is live.

## 🧾 Shared Types

```mermaid
%%{init: {"theme": "base"}}%%
classDiagram
  class UserDto {
    id
    primaryAddress
    role : UserRole
    status : UserStatus
  }
  class IdentityLinkDto {
    provider : IdentityProvider
    providerId
  }
  class PointLedgerDto {
    currency : rp or xp
    amount : decimal string
  }
  class ReserveSnapshotDto {
    trxReserveSun : decimal string
    priceSunPerTrillion : decimal string
  }
  UserDto "1" --> "*" IdentityLinkDto
  UserDto "1" --> "*" PointLedgerDto
```

The `*Dto` types are the JSON shapes that the UpDawg services send. They include `UserDto`, `UserInfoDto`, `IdentityLinkDto`, `ActivityDto`, `PointLedgerDto`, `ReserveSnapshotDto`, `AdminAuditLogDto` and `LegacyUserDto`. Amounts inside them are decimal strings.

Each union type also comes with a list and a guard, so you can check input at runtime. For example, `USER_ROLES` lists the roles, and `isUserRole` tests a value.

`DATABASES` and `MONGO_USERS` hold the UpDawg MongoDB names.

## 🛡️ Guarantees

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  pkg["🐶 @udawgorg/core"] --> n1["🚫 no network calls"]
  pkg --> n2["🚫 no keys, no signing"]
  pkg --> n3["🚫 no env read on import"]
  pkg --> n4["✅ bigint for every amount"]
  classDef violet fill:#6d28d9,stroke:#4c1d95,color:#ffffff
  classDef green fill:#22c55e,stroke:#15803d,color:#052e16
  class pkg violet
  class n1,n2,n3,n4 green
```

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
