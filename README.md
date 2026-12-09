# VoteTrace Nigeria

**License:** Apache License 2.0 (`Apache-2.0`) | **Languages:** English (`en`), Hausa (`ha`), Yorùbá (`yo`), Igbo (`ig`), Nigerian Pidgin (`pcm`) | **Test Suite:** 62/62 passing

> **Strict Non-Partisan Civic Charter:** VoteTrace Nigeria is built to preserve primary polling-unit evidence and compare it transparently against official INEC collation records. It **never** calls or projects election winners, **never** overwrites citizen-reported numbers with reviewer edits, **never** deletes minority or conflicting submissions, and **never** uses generative AI to invent or alter electoral figures.

---

## Live Production Platform

| Surface | Live URL | Purpose |
| :--- | :--- | :--- |
| **Main Portal** | `https://votetrace.ng` | 176,846 polling-unit lookup, live coverage, and citizen evidence entry |
| **UN SDG Impact Alignment** | `https://votetrace.ng/#sdg-alignment` | Explicit SDG 16, 10, 17, 9, and 5 documentation across 5 languages |
| **Observer & Partner Room** | `https://votetrace.ng/partners` | Equal-access workspace for CSOs, international observers, media, and all 22 political parties |
| **Cryptographic Verifier** | `https://votetrace.ng/integrity` | Client-side SHA-256, hourly RFC 6962 Merkle proofs, and Evidence Act s.84 bundle verification |
| **National Dashboard & Map** | `https://votetrace.ng/dashboard` / `/map` | Real-time 36 States + FCT coverage, discrepancies, and geospatial explorer |
| **Open Reference API** | `https://votetrace.ng/api/v1/states` | Public read-only REST endpoints for researchers and journalists |

---

## UN Sustainable Development Goals (SDG) Alignment

| SDG Goal | Official Targets | How VoteTrace Nigeria Delivers Impact |
| :--- | :--- | :--- |
| **SDG 16 (Primary Anchor): Peace, Justice & Strong Institutions** | `16.1`, `16.5`, `16.6`, `16.7`, `16.10` | Tamper-evident Form EC8A documentation builds accountable institutions (`16.6`), expands participatory oversight across 176,846 polling units (`16.7`), guarantees public access to verifiable records (`16.10`), deters result alteration (`16.5`), and reduces rumor-driven election violence (`16.1`). |
| **SDG 10: Reduced Inequalities** | `10.2` | Native 5-language pure-orthography localization (`en`, `ha`, `yo`, `ig`, `pcm`) and low-bandwidth mobile access give rural and non-English-speaking voters equal civic reporting power. |
| **SDG 17: Partnerships for the Goals** | `17.16`, `17.17` | Equal-access Observer and Partner portals unite domestic CSOs, international election missions, newsrooms, and researchers under shared non-partisan standards. |
| **SDG 9: Industry, Innovation & Infrastructure** | `9.c` | Zero-AI, offline-resilient open civic digital public infrastructure engineered for real Nigerian election-day network conditions. |
| **SDG 5: Gender Equality** | `5.5` | NDPA privacy-by-design pseudonymous reporting lowers safety and social barriers so women and youth can participate safely as citizen monitors. |

---

## Architecture & Cryptographic Integrity Overview

VoteTrace Nigeria covers the complete official statutory INEC electoral hierarchy with strictly real database records:
* **176,846** Polling Units across **8,809** Wards, **774** LGAs, **36 States + FCT**
* **22** officially registered INEC political parties (with verified official emblems)
* **15,128** versioned 2027 election candidacies (with court-order and Section 32 substitution history)

### Deterministic Verification & Privacy Pipeline (Zero-AI)
1. **Client-Side SHA-256 Sealing:** Original Form EC8A photographs and vote counts are hashed on the citizen's device prior to upload, with offline IndexedDB queueing for intermittent 2G/3G networks.
2. **Evidence Immutability:** Confirmed submissions lock original files alongside hourly **RFC 6962 Merkle roots**, **FreeTSA RFC 3161** trusted timestamps, and off-account **Cloudflare KV** public checkpoints.
3. **Evidence Act Section 84 Bundles:** Polling-unit and discrepancy records export as self-verifying JSON bundles verified directly in the browser on `/integrity`.
4. **Perceptual Deduplication (`DCT pHash`):** Groups forwarded copies of the same sheet into a single witness cluster without erasing minority or conflicting reports.
5. **NDPA 2023 Privacy-by-Design:** Public images strip EXIF device metadata automatically, public exports expose zero PII, and encrypted GPS records auto-purge after 90 days unless placed under formal Legal Hold.

---

## Monorepo Structure

```text
vote_trace/
├── apps/web/                 # Next.js 15 App Router web application, APIs (/api/v1/*), self-hosted WOFF2 fonts & tests
├── packages/shared/          # Shared TypeScript core: Merkle integrity, reconciliation engine, governance, 5-language i18n
├── packages/db/              # PostgreSQL migrations (0001-0010), RLS policies, INEC importers & readiness auditors
├── docs/                     # Operational runbook, NDPA/Section 84 audit checklist, and funding plans
├── scripts/                  # Git commit-msg validator, chaos 2G benchmark, pilot simulation, task logger
├── GOVERNANCE.md             # Non-partisan charter, zero-AI commitment & conflict-of-interest rules
├── CONTRIBUTING.md           # Contribution guide, Conventional Commits v1.0.0 & verification rules
├── CODE_OF_CONDUCT.md        # Contributor Covenant v2.1 + Civic Integrity Addendum
└── SECURITY.md               # Vulnerability disclosure process & safe harbor policy
```

---

## Local Quickstart

### Prerequisites
* **Node.js** `>= 20.0.0`
* **pnpm** `9.15.0` (via `corepack enable`)

### Setup & Verification
1. Clone the repository and install workspace dependencies:
   ```bash
   git clone https://github.com/votetrace-ng/vote_trace.git
   cd vote_trace
   pnpm install
   pnpm hooks:install
   ```
2. Configure environment variables (never commit `.env.local` files):
   ```bash
   cp .env.example apps/web/.env.local
   ```
3. Run static typechecking and the unit test suite:
   ```bash
   pnpm typecheck
   pnpm test
   ```
4. Start the local Next.js development server:
   ```bash
   pnpm dev
   ```

---

## Open Public REST API (`/api/v1`)

All public reference endpoints return structured JSON without requiring authentication:
* `GET /api/v1/states` (36 States + FCT with INEC codes and polling-unit counts)
* `GET /api/v1/lgas?state_id=24` (Local Government Areas by state)
* `GET /api/v1/wards?lga_id=2401` (Wards mapped to Senatorial and Federal constituencies)
* `GET /api/v1/polling-units/search?q=24-08-05-012` (Lookup by INEC code or location)
* `GET /api/v1/parties` (All 22 INEC-registered political parties)
* `GET /api/v1/elections` and `/api/v1/elections/[id]/candidates?include_history=true`

---

## Governance, Security & Independence Notice

* **Governance & Non-Partisan Rules:** See [GOVERNANCE.md](GOVERNANCE.md).
* **Contributing Guidelines:** See [CONTRIBUTING.md](CONTRIBUTING.md).
* **Code of Conduct:** See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
* **Security & Responsible Disclosure:** See [SECURITY.md](SECURITY.md) or contact `admin@votetrace.ng`.

VoteTrace Nigeria is an independent civic-technology project and is **not** affiliated with, endorsed by, or operated by the Independent National Electoral Commission (INEC).

---

## License

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) for full terms.
