# VoteTrace Nigeria — System Architecture

> **Canonical Specifications:** See [`IMPLEMENTATION_PLAN.md`](./IMPLEMENTATION_PLAN.md) for the complete Phase 0–9 roadmap, 22-table SQL DDL + hardening/retention migrations, `/api/v1` specification, and 15 Critical Reporting Rules matrix, and [`DESIGN.md`](./DESIGN.md) for the Verge-inspired `#131313` + Nigerian green-and-white (`#008751` / `#2ED47A` / `#ffffff`) design system.

## 1. Mission, Priorities & Non-Negotiable Boundaries
VoteTrace Nigeria is a nationwide, politically neutral citizen election reporting, evidence verification, and transparency platform built for the **2027 Nigerian General Elections**.

### Development Priority Order
1. **Evidence Preservation:** Acknowledge, identify, hash (`SHA-256`), timestamp, and immutably store every valid submission *before* asynchronous AI runs.
2. **Reporting Simplicity:** Saved Polling-Unit profiles (`user_polling_units`) enable 1-tap location retrieval while keeping per-submission `result_submissions.polling_unit_id` strictly decoupled so citizens can report from any polling unit.
3. **AI-Assisted Verification:** Asynchronous Python workers (`OpenCV` + `PaddleOCR` + `OpenAI API`) extract `Form EC8A`+ data, compare Manual vs. AI figures without overwriting manual input, assess multi-submission independence, and route anomalies to human reviewers (`reviewer_assignments`).
4. **Public Transparency:** Public dashboards, interactive maps (`OpenStreetMap` + `MapLibre GL`), and Polling-Unit Detail pages present all corroborated and conflicting evidence while distinguishing citizen reports from official INEC records.
5. **Official Result Reconciliation:** Automated comparison against official INEC records across Polling Unit, Ward, LGA, State, and National collation levels (`official_inec_results`, `collation_records`, `discrepancy_reports`), generating factual explanations without concluding electoral fraud or declaring winners.
6. **Nationwide Scalability:** Independently scalable Reporting API, Redis/Celery AI workers, S3-compatible WORM storage, and Edge-cached public dashboards.

## 2. Current Runtime Implementation Status (Phases 1 to 3 + OVH Live Supabase)
- **Monorepo (`pnpm` workspaces):**
  - `infra/ovh-supabase-setup.md` & `packages/db/scripts/migrate-and-seed.mjs`: Turn-key OVHcloud `VPS-2` + Dokploy + Self-Hosted Supabase bootstrap runbook and automated Postgres migration/seed runner (`pnpm.cmd db:bootstrap`, including deterministic UUID seeding for `elections`, `candidates`, and versioned `candidacies`).
  - `packages/db`: Production PostgreSQL/PostGIS migrations (`0001_votetrace_core.sql`, `0002_hardening.sql`, `0003_retention_and_holds.sql`) + validated Nigerian electoral seed (`packages/db/seed/nigeria-electoral-seed.json`).
  - `packages/shared`: Shared TypeScript models, canonical INEC PU code normalizer (`SS-LL-WW-PPP`), election-specific `Form EC8A` template builders, Phase 2 auth/profile/GPS proximity models, and Phase 3 non-destructive `Form EC8A` tally validation (`validateManualTally()`).
  - `apps/backend-ai`: Python INEC electoral data ingestion, national invariant validator (`37` States + FCT, `774` LGAs, `8,809` Wards, `176,846` Polling Units, `18` Political Parties), and non-destructive candidacy substitution versioning engine + unit tests.
  - `apps/web`: Next.js 15 App Router application implementing `DESIGN.md`, Landing Page (`/`), Phase 1 directories (`/polling-units`, `/parties`, `/candidates`), Phase 2 Authentication & Onboarding (`/register`, `/login`, `/verify`, `/onboarding`, `/profile` with 1-tap Google OAuth, Reusable Reporting Location Switcher, and consent-first supplementary GPS check), Phase 3 Election Result Reporting Engine (`/submit` 3-mode wizard for `COMBINED`, `MANUAL_ONLY`, `PHOTO_ONLY` with WebCrypto `SHA-256` hashing, Canvas image-quality guardrails, `IndexedDB` offline outbox, and publicly shareable zero-PII `/submissions/[slug]` receipt pages), and 26 `/api/v1/*` REST endpoints.
- **Dual-Mode Adapters (`electoral-repo.ts`, `auth-repo.ts`, `submission-repo.ts`, `evidence-storage.ts`):** Operate seamlessly in local dev mode and switch automatically to Self-Hosted Supabase (`@supabase/ssr` + Service Role admin client + `votetrace-staging` / `votetrace-evidence` storage buckets) once OVHcloud Supabase environment variables are populated.

## 3. Core Architectural Invariants & Final Decisions
- **Fast Citizen Onboarding (Google OAuth + Email/Phone):** Mandatory authentication before confirming submissions supports **1-tap Google Sign-Up / Sign-In (OAuth 2.0 PKCE)** alongside Email/Password and Phone OTP, auto-provisioning `users` and `user_profiles` while keeping all personal identifiers strictly private.
- **Three Supported Reporting Modes:** `MANUAL_ONLY`, `PHOTO_ONLY` (JPEG, PNG, HEIC conversion, PDF), and `COMBINED` (preferred workflow).
- **Versioned Candidacies:** Withdrawals, substitutions, and court-ordered candidate changes append versioned rows in `candidacies` without overwriting historical records.
- **Strict Separation of Records:** `party_vote_records` tags every tally row by `source` (`MANUAL_ENTRY`, `AI_EXTRACTED`, `OFFICIAL_INEC`, `OFFICIAL_COLLATION`) so AI extractions never mutate citizen manual entries and citizen reports never mix with official INEC figures.
- **Append-Only Auditability & Retention:** Confirmed evidence is stored in versioned AWS S3 Object Lock Compliance mode (7-year minimum, subject to legal review); drafts expire after 30 days; encrypted GPS & keyed-HMAC device identifiers purge 90 days post-election unless held under `legal_holds`.
- **External Data Provenance (Dataminal API):** Dataminal (`dataminal.com`) is integrated strictly via its official JSON API (`DATAMINAL_API_KEY`, zero HTML scraping) for cross-verification and party/candidate reconciliation; public redistribution remains gated (`DATAMINAL_PUBLIC_SYNC_ENABLED=false`) pending written licensing agreement, while primary INEC publications remain authoritative (including educational qualifications excluded by Dataminal).
