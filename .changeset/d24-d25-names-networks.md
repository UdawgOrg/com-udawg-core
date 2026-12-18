---
"@udawgorg/core": minor
---

## ⛓️ TRON networks and 🗄️ database names (D24, D25)

### 🗂️ Table Of Contents

- [⛓️ Networks](#️-networks)
- [🗄️ Database and user names](#️-database-and-user-names)
- [🚚 Migration](#-migration)

### ⛓️ Networks

I added the TRON network table: `TRON_NETWORKS`, `TRON_NETWORK_NAMES`, `isTronNetworkName`, `parseTronNetwork` and `resolveTronNetwork`, with the `TronNetwork` and `TronNetworkName` types.

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  env["⚙️ TRON_NETWORK"] --> r["⛓️ resolveTronNetwork"]
  r --> m["🌐 mainnet · TFLBD1…"]
  r --> s["🧪 shasta · TBLUAJ…"]
  r --> l["💻 local · UDAWG_V1_ADDRESS"]
  r -. "blank or unknown" .-> x["⛔ throws"]
  classDef violet fill:#6d28d9,stroke:#4c1d95,color:#ffffff
  classDef green fill:#22c55e,stroke:#15803d,color:#052e16
  classDef amber fill:#f59e0b,stroke:#b45309,color:#1c1917
  classDef red fill:#ef4444,stroke:#b91c1c,color:#ffffff
  class env,r violet
  class m green
  class s,l amber
  class x red
```

A blank or unknown value throws instead of falling back to mainnet. `TRON_FULL_NODE_URL` overrides the node, and `UDAWG_V1_ADDRESS` sets the local token address.

### 🗄️ Database and user names

`DATABASES` (`com-udawg-auth-db`, `com-udawg-api-db`, `com-udawg-analytics-db`, `com-udawg-legacy-bot-db`) and `MONGO_USERS` (`com-udawg-<service>`) hold the D24 names, so services import them instead of typing the strings.

### 🚚 Migration

The legacy migration now writes `com-udawg-legacy-bot-db` and `com-udawg-auth-db` as the `com-udawg-migrate` user.
