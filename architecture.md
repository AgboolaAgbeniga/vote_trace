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

## 2. Selected Technology Stack
- **Frontend & Design System:** Next.js (App Router), React, TypeScript, Tailwind CSS, `shadcn/ui`, PWA capabilities, styled per `DESIGN.md` (`#131313` canvas, Nigerian green-and-white `#008751` / `#2ED47A` / `#ffffff` ramp, zero partisan colors).
- **Backend:** FastAPI (Python) + Next.js API Route Handlers (`/api/v1/*`).
- **Database & Auth:** PostgreSQL 16 / Supabase (`PostGIS`, `pg_trgm`, `pgcrypto`) + Supabase Auth (Email & Phone OTP + RBAC).
- **AI, OCR & Queues:** Python 3.12, OpenCV, PaddleOCR, Hybrid OpenAI API (zero-retention) + self-hosted open-weight vision fallback, Redis, and Celery.
- **Storage & Maps:** AWS S3 (versioning + Object Lock Compliance Mode, 7-year minimum) + 30-day staging & EXIF-scrubbed public derivative buckets; OpenStreetMap + MapLibre GL.

## 3. Core Architectural Invariants
- **Three Supported Reporting Modes:** `MANUAL_ONLY`, `PHOTO_ONLY` (JPEG, PNG, HEIC conversion, PDF), and `COMBINED` (preferred workflow).
- **Versioned Candidacies:** Withdrawals, substitutions, and court-ordered candidate changes append versioned rows in `candidacies` without overwriting historical records.
- **Strict Separation of Records:** `party_vote_records` tags every tally row by `source` (`MANUAL_ENTRY`, `AI_EXTRACTED`, `OFFICIAL_INEC`, `OFFICIAL_COLLATION`) so AI extractions never mutate citizen manual entries and citizen reports never mix with official INEC figures.
- **Append-Only Auditability:** Every administrative, review, or state-changing action appends a hash-chained record to `audit_events`; conflicting or minority submissions are never deleted.
- **Grounded AI Election Assistant:** `POST /api/v1/assistant/query` answers strictly via read-only analytical tools over verified platform tables, citing supporting Polling Unit / Discrepancy IDs and stating missing or unverified coverage explicitly.

## 4. Final Decisions (see IMPLEMENTATION_PLAN.md Section 14)
- Mandatory registration to submit; public browsing open.
- Evidence in a versioned S3 bucket with Object Lock Compliance (7-year minimum, subject to legal review); drafts and temp files expire at 30 days; legal holds override.
- OpenStreetMap + MapLibre maps; hybrid AI (PaddleOCR/OpenCV, OpenAI under zero-retention, self-hosted fallback).
- Raw GPS and device hashes are encrypted, keyed-HMAC, and purged 90 days after the election unless held.
- Confirmed submissions are frozen and undeletable; drafts hold unconfirmed values until confirm.
