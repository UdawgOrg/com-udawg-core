---
"@udawgorg/core": patch
---

## 📖 A README for npm users

### 🗂️ Table Of Contents

- [✨ What changed](#-what-changed)

### ✨ What changed

I rewrote the README for developers who install the package. It has a Mermaid diagram and a usage example for every area: amounts, addresses, TronLink signatures, networks, the UDAWG v1 and v2 maths, and the shared types. Contributor material moved to CONTRIBUTING, and the README links there once.

```mermaid
%%{init: {"theme": "base"}}%%
flowchart LR
  readme["📖 README"] --> users["👩‍💻 package users"]
  contrib["🤝 CONTRIBUTING"] --> devs["🛠️ contributors"]
  readme -. "one link" .-> contrib
  classDef violet fill:#6d28d9,stroke:#4c1d95,color:#ffffff
  classDef sky fill:#38bdf8,stroke:#0369a1,color:#0c1a2b
  class readme,users violet
  class contrib,devs sky
```
