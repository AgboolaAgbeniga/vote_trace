# VoteTrace Nigeria — Unified Master Implementation Plan & Technical Execution Blueprint

**Project:** VoteTrace Nigeria — AI-Powered Citizen Election Reporting, Result Verification & Transparency Platform  
**Target Election Cycle:** 2027 Nigerian General Elections  
**Implementation Approach:** Agile, modular, phased execution (Phases 0–9 across a 15-week core engineering schedule + nationwide operational rollout)  
**Core Principle:** *Every Polling Unit. Every Result. Every Record.*

> [!IMPORTANT]
> **Central Non-Partisan & Evidentiary Mandate:** VoteTrace Nigeria preserves citizen-documented polling-unit announcements, establishes independent multi-submission agreement, and reconciles citizen records against official INEC publications across collation tiers. It **never** silently alters manual entries, **never** discards minority/conflicting evidence, **never** automatically labels a discrepancy "electoral fraud", and **never** declares an election winner.

---

## 1. Unified System Architecture & Technology Stack (Phase 0 Baseline)

### 1.1 Canonical Technology Matrix

| Component | Selected Technology | Architectural Role & Scaling Boundary |
| :--- | :--- | :--- |
| **Frontend & PWA** | **Next.js (App Router), React, TypeScript** | Responsive Web App + Offline-capable PWA; client-side image quality checks (blur/dark/crop/HEIC conversion) and resumable uploads. |
| **UI & Design System** | **Tailwind CSS, shadcn/ui, `DESIGN.md`** | `#131313` editorial dark canvas, Nigerian green-and-white (`#008751` / `#2ED47A` / `#ffffff`) accent flow, `EvidenceStream` timeline, pill geometry, and accessible status tokens. |
| **Backend APIs** | **FastAPI (Python) & Next.js API Route Handlers** | Versioned `/api/v1/*` REST APIs; independent horizontal scaling between citizen write ingestion, AI services, and public read dashboards. |
| **Database & Geospatial** | **PostgreSQL 16 / Supabase (`PostGIS`, `pg_trgm`, `pgcrypto`)** | 22-table relational core + hardening/retention tables, spatial polling-unit queries, strict Row-Level Security (RLS), and append-only `audit_events`. |
| **Authentication** | **Supabase Auth (Google OAuth + Email + Phone OTP)** | 1-tap Sign up / Sign in with Google (PKCE), Email/Password, and Phone OTP verification; RBAC for Citizens, Independent Reviewers, Auditors, and Admins. |
| **Image & OCR Pipeline** | **Python 3.12, OpenCV, PaddleOCR** | Perspective deskewing, CLAHE low-light enhancement, quality gating, perceptual hashing (`pHash`), and table/layout OCR for `Form EC8A`+. |
| **AI & Vision / Assistant** | **Hybrid: OpenAI API (Zero-Retention) + Self-Hosted Open-Weight Fallback** | Multimodal `Form EC8A` cross-verification, neutral discrepancy explanations, and citation-locked `/api/v1/assistant/query` analytics agent. |
| **Background Queues** | **Redis & Celery** | Asynchronous decoupling so uploads are acknowledged, hashed, and preserved *before* AI extraction runs; isolates election-night queue spikes. |
| **Evidence Storage** | **AWS S3 (Versioning + Object Lock Compliance Mode) + Staging & CDN Buckets** | 7-year locked originals (`evidence`), 30-day draft/temp (`staging`), ClamAV malware scanning, and EXIF-scrubbed public WebP derivatives. |
| **Maps & Geography** | **OpenStreetMap + MapLibre GL** | Clustered national/state/LGA/ward map markers and boundary overlays reflecting live polling-unit verification states across ~176,846 polling units. |
| **Infrastructure & CI/CD** | **Containerized Cloud Services + GitHub Actions CI/CD + Edge CDN/WAF** | Independent autoscaling groups for Reporting API, Celery AI Workers, Object Vault, and Edge-Cached Public Dashboard. |

### 1.2 Decoupled Runtime Architecture Diagram

```mermaid
flowchart TD
    subgraph Clients["User & Public Interfaces (Next.js + shadcn/ui)"]
        AuthOnboarding["Onboarding & Saved PU Profile"]
        ReportEngine["Result Reporting Engine (Manual / Photo / Combined)"]
        PublicDash["Public Dashboard, Map & PU Detail Pages"]
        ReviewPortal["Human Verification & Admin Review Portal"]
        AssistantUI["Conversational AI Election Assistant"]
    end

    subgraph Edge["CDN, WAF & Rate Limiting"]
        Gateway["API Gateway / Edge Cache / DDoS Shield"]
    end

    subgraph Services["Independently Scalable Backend Tier"]
        NextSvc["Next.js App & BFF API (/api/v1/*)"]
        FastAPISvc["FastAPI Reporting, Verification & Assistant Service"]
        SupaAuth["Supabase Auth (Email + Phone OTP + RBAC)"]
    end

    subgraph AsyncAI["Asynchronous Processing Tier (Redis + Celery)"]
        Broker["Redis Task Broker & Priority Queues"]
        MalwareGuard["File Validator, HEIC/PDF Normalizer & Malware Scanner"]
        CVPipeline["OpenCV + PaddleOCR + OpenAI Vision Extractor"]
        Reconciler["Manual-vs-AI, Multi-Submission & INEC Collation Engine"]
    end

    subgraph Persistence["Data & Immutable Evidence Layer"]
        Postgres["Supabase PostgreSQL + PostGIS (22 Core Tables)"]
        VaultS3["S3 Object Storage (Immutable Originals + SHA-256)"]
        PublicS3["CDN Derivative Bucket (Preview & Redacted Copies)"]
        OpenAI["OpenAI API (Structured Vision & Grounded Assistant)"]
    end

    AuthOnboarding --> Gateway
    ReportEngine --> Gateway
    PublicDash --> Gateway
    ReviewPortal --> Gateway
    AssistantUI --> Gateway

    Gateway --> NextSvc
    Gateway --> FastAPISvc
    NextSvc --> SupaAuth
    FastAPISvc --> SupaAuth
    FastAPISvc --> Postgres
    ReportEngine -->|"Presigned Upload"| VaultS3

    FastAPISvc -->|"Acknowledge First, Enqueue Second"| Broker
    Broker --> MalwareGuard
    MalwareGuard --> VaultS3
    MalwareGuard --> PublicS3
    MalwareGuard --> CVPipeline
    CVPipeline --> OpenAI
    CVPipeline --> Reconciler
    Reconciler --> Postgres
    FastAPISvc -->|"Read-Only Grounded Tools"| OpenAI
```

### 1.3 Core User Journey Flow (Saved Profile → 3 Reporting Modes → Receipt & Verification)

```mermaid
sequenceDiagram
    actor Citizen
    participant App as Next.js Reporting UI
    participant API as Reporting API (/api/v1)
    participant S3 as Immutable S3 Vault
    participant DB as PostgreSQL + Audit Log
    participant Celery as Celery AI Worker

    Citizen->>App: Open "Submit Result"
    App->>API: GET /api/v1/users/me/polling-units
    API-->>App: Default Saved PU (with option: "Choose Another PU")
    Citizen->>App: Confirm PU (or pick alternate PU) + Select Election Category
    App->>API: GET /api/v1/elections/{id}/candidates & form template
    API-->>App: Participating Parties, Candidates & Dynamic Form Rules

    alt Mode 1: Manual Only
        Citizen->>App: Enter party votes + accreditation/valid/rejected/total
        App->>App: Validate math rules (explain errors, never auto-alter figures)
    else Mode 2: Photo Only
        Citizen->>App: Capture/Select JPEG/PNG/HEIC/PDF
        App->>App: Client quality check (blur, crop, dark, resolution warnings)
    else Mode 3: Combined (Preferred)
        Citizen->>App: Enter manual figures + attach official result sheet photo(s)
        App->>App: Run both math checks & image quality preview warnings
    end

    Citizen->>App: Review Confirmation Summary & Attest Accuracy
    App->>API: POST /api/v1/submissions (creates draft + explicit polling_unit_id)
    opt Document(s) Attached
        App->>S3: Upload original bytes -> compute & verify SHA-256
        App->>API: POST /api/v1/submissions/{id}/documents
    end
    App->>API: POST /api/v1/submissions/{id}/confirm
    API->>DB: Commit immutable submission + audit_events record
    API->>Celery: Enqueue async OCR / Manual-vs-AI / Consensus job
    API-->>App: Return Submission Receipt (ID, Evidence Ref, Timestamp, SHA-256, Share URL)
```

---

## 2. Relational Database Implementation Specification (22 Core Entities + 3 Supporting Tables)

> [!CAUTION]
> **Decoupled Saved Location Rule:** `user_polling_units` stores a citizen's saved default/preferred polling unit(s) for fast election-day UX, whereas `result_submissions.polling_unit_id` **explicitly and immutably** records the polling unit selected for that specific report. Changing a user's profile preference must **never** retroactively alter or imply the polling unit of any submission.

### 2.1 Entity-Relationship Diagram (22 Core Tables)

```mermaid
erDiagram
    USERS ||--|| USER_PROFILES : has
    USERS ||--o{ USER_POLLING_UNITS : saves_preference
    USERS ||--o{ RESULT_SUBMISSIONS : submits
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ REVIEWER_ASSIGNMENTS : assigned_to

    STATES ||--o{ LOCAL_GOVERNMENTS : contains
    LOCAL_GOVERNMENTS ||--o{ WARDS : contains
    WARDS ||--o{ POLLING_UNITS : contains
    POLLING_UNITS ||--o{ USER_POLLING_UNITS : referenced_by

    ELECTIONS ||--o{ CANDIDACIES : contests_in
    POLITICAL_PARTIES ||--o{ CANDIDACIES : sponsors
    CANDIDATES ||--o{ CANDIDACIES : holds

    ELECTIONS ||--o{ RESULT_SUBMISSIONS : for_election
    POLLING_UNITS ||--o{ RESULT_SUBMISSIONS : reported_at
    RESULT_SUBMISSIONS ||--o{ RESULT_DOCUMENTS : attaches
    RESULT_SUBMISSIONS ||--o{ EXTRACTED_RESULTS : yields_ocr
    RESULT_SUBMISSIONS ||--o{ PARTY_VOTE_RECORDS : records_manual_or_ai
    RESULT_SUBMISSIONS ||--o{ VERIFICATION_RECORDS : audited_by
    RESULT_SUBMISSIONS ||--o{ REVIEWER_ASSIGNMENTS : queued_in

    POLLING_UNITS ||--o{ OFFICIAL_INEC_RESULTS : has_official_pu
    ELECTIONS ||--o{ COLLATION_RECORDS : has_collation
    OFFICIAL_INEC_RESULTS ||--o{ DISCREPANCY_REPORTS : compared_in
    COLLATION_RECORDS ||--o{ DISCREPANCY_REPORTS : compared_in
    POLLING_UNITS ||--o{ DISCREPANCY_REPORTS : flagged_at
```

### 2.2 Production SQL Schema (`packages/db/migrations/0001_votetrace_core.sql`)

```sql
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =========================================================
-- ENUMERATIONS
-- =========================================================
CREATE TYPE election_category AS ENUM (
  'PRESIDENTIAL',
  'GOVERNORSHIP',
  'SENATORIAL',
  'HOUSE_OF_REPS',
  'STATE_HOUSE_OF_ASSEMBLY'
);

CREATE TYPE submission_method AS ENUM (
  'MANUAL_ONLY',
  'PHOTO_ONLY',
  'COMBINED'
);

CREATE TYPE location_verification_status AS ENUM (
  'GPS_NEAR_POLLING_UNIT',
  'GPS_CAPTURED_DISTANT',
  'PERMISSION_UNAVAILABLE',
  'NOT_APPLICABLE_DESKTOP'
);

CREATE TYPE manual_ai_comparison_status AS ENUM (
  'NOT_APPLICABLE',
  'PENDING_AI',
  'EXACT_MATCH',
  'PARTIAL_MATCH',
  'NUMERICAL_DISCREPANCY',
  'DOCUMENT_UNREADABLE',
  'POLLING_UNIT_MISMATCH',
  'HUMAN_REVIEW_REQUIRED'
);

CREATE TYPE pu_verification_state AS ENUM (
  'NO_SUBMISSIONS',
  'SUBMISSION_RECEIVED',
  'UNDER_VERIFICATION',
  'CORROBORATED_EVIDENCE',
  'CONFLICTING_SUBMISSIONS'
);

CREATE TYPE vote_record_source AS ENUM (
  'MANUAL_ENTRY',
  'AI_EXTRACTED',
  'OFFICIAL_INEC',
  'OFFICIAL_COLLATION'
);

CREATE TYPE user_role AS ENUM (
  'CITIZEN',
  'VERIFIED_REPORTER',
  'INDEPENDENT_REVIEWER',
  'AUDITOR',
  'ADMIN'
);

-- =========================================================
-- 1-3. USERS, PROFILES & SAVED POLLING UNITS (PHASE 2)
-- =========================================================
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  auth_provider VARCHAR(32) NOT NULL DEFAULT 'EMAIL', -- 'GOOGLE', 'EMAIL', 'PHONE'
  email_verified_at TIMESTAMPTZ,
  phone_verified_at TIMESTAMPTZ,
  role user_role NOT NULL DEFAULT 'CITIZEN',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name VARCHAR(120) NOT NULL,
  reporter_verification_status VARCHAR(40) NOT NULL DEFAULT 'STANDARD', -- STANDARD, PHONE_VERIFIED, ACCREDITED_OBSERVER
  preferred_language VARCHAR(16) DEFAULT 'en',
  submission_count INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================================
-- 4-7. ELECTORAL GEOGRAPHY HIERARCHY (PHASE 1)
-- =========================================================
CREATE TABLE states (
  id SMALLINT PRIMARY KEY,                      -- 1..37 (36 States + FCT)
  inec_code CHAR(2) UNIQUE NOT NULL,
  name VARCHAR(80) UNIQUE NOT NULL,
  geopolitical_zone VARCHAR(30) NOT NULL,
  boundary GEOGRAPHY(MULTIPOLYGON, 4326),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE local_governments (
  id SERIAL PRIMARY KEY,
  state_id SMALLINT NOT NULL REFERENCES states(id),
  inec_code VARCHAR(8) UNIQUE NOT NULL,         -- e.g. '24-08'
  name VARCHAR(120) NOT NULL,
  boundary GEOGRAPHY(MULTIPOLYGON, 4326),
  UNIQUE (state_id, name)
);

-- Constituency lookup metadata for Senatorial, House of Reps & State Assembly mapping
CREATE TABLE constituencies (
  id SERIAL PRIMARY KEY,
  state_id SMALLINT NOT NULL REFERENCES states(id),
  category election_category NOT NULL,          -- SENATORIAL, HOUSE_OF_REPS, STATE_HOUSE_OF_ASSEMBLY
  inec_code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL
);

CREATE TABLE wards (
  id SERIAL PRIMARY KEY,
  local_government_id INT NOT NULL REFERENCES local_governments(id),
  senatorial_constituency_id INT REFERENCES constituencies(id),
  federal_constituency_id INT REFERENCES constituencies(id),
  state_constituency_id INT REFERENCES constituencies(id),
  inec_code VARCHAR(12) UNIQUE NOT NULL,        -- e.g. '24-08-05'
  name VARCHAR(150) NOT NULL,
  registration_area_metadata JSONB DEFAULT '{}'::jsonb,
  boundary GEOGRAPHY(MULTIPOLYGON, 4326)
);

CREATE TABLE polling_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Stable internal database ID
  state_id SMALLINT NOT NULL REFERENCES states(id),
  local_government_id INT NOT NULL REFERENCES local_governments(id),
  ward_id INT NOT NULL REFERENCES wards(id),
  pu_code VARCHAR(25) UNIQUE NOT NULL,           -- Official INEC identifier e.g. '24-08-05-012'
  legacy_pu_code VARCHAR(30),
  name TEXT NOT NULL,
  address_description TEXT,
  registered_voters INT CHECK (registered_voters >= 0),
  location GEOGRAPHY(POINT, 4326),
  is_active BOOLEAN NOT NULL DEFAULT true,
  historical_boundary_notes JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pu_hierarchy ON polling_units(state_id, local_government_id, ward_id);
CREATE INDEX idx_pu_code_search ON polling_units(pu_code);
CREATE INDEX idx_pu_name_trgm ON polling_units USING GIN(name gin_trgm_ops);
CREATE INDEX idx_pu_geo ON polling_units USING GIST(location);

-- Saved Polling-Unit Preferences (Decoupled from Submissions!)
CREATE TABLE user_polling_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  polling_unit_id UUID NOT NULL REFERENCES polling_units(id),
  label VARCHAR(80) DEFAULT 'My Default Polling Unit',
  is_primary BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_one_primary_pu_per_user
  ON user_polling_units(user_id) WHERE is_primary = true;

-- =========================================================
-- 8-11. ELECTIONS, PARTIES, CANDIDATES & VERSIONED CANDIDACIES
-- =========================================================
CREATE TABLE political_parties (
  id SERIAL PRIMARY KEY,
  acronym VARCHAR(16) UNIQUE NOT NULL,          -- APC, PDP, LP, NNPP, APGA...
  name TEXT UNIQUE NOT NULL,
  registration_status VARCHAR(40) NOT NULL DEFAULT 'REGISTERED',
  logo_url TEXT,
  official_website TEXT,
  registration_info JSONB DEFAULT '{}'::jsonb,
  historical_records JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE elections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_year SMALLINT NOT NULL,              -- e.g. 2027
  category election_category NOT NULL,
  title TEXT NOT NULL,                          -- e.g. '2027 Kano Governorship Election'
  state_id SMALLINT REFERENCES states(id),      -- NULL for Presidential
  constituency_id INT REFERENCES constituencies(id), -- Set for Senate / Reps / State Assembly
  election_date DATE NOT NULL,
  official_form_code VARCHAR(20) NOT NULL DEFAULT 'EC8A',
  form_template_schema JSONB NOT NULL,          -- Election-specific fields & validation rules
  status VARCHAR(30) NOT NULL DEFAULT 'UPCOMING'
);

CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  photo_url TEXT,
  educational_qualifications JSONB DEFAULT '[]'::jsonb,
  public_particulars JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Versioned Candidate-Election-Party Relationship (Preserves substitutions/court changes)
CREATE TABLE candidacies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID NOT NULL REFERENCES elections(id),
  political_party_id INT NOT NULL REFERENCES political_parties(id),
  candidate_id UUID NOT NULL REFERENCES candidates(id),
  deputy_or_running_mate_id UUID REFERENCES candidates(id),
  position_title VARCHAR(100) NOT NULL,
  version_number INT NOT NULL DEFAULT 1,
  is_current BOOLEAN NOT NULL DEFAULT true,
  candidacy_status VARCHAR(40) NOT NULL DEFAULT 'PUBLISHED', -- PUBLISHED, WITHDRAWN, SUBSTITUTED, COURT_ORDERED, DISQUALIFIED
  source_document_url TEXT NOT NULL,
  publication_date DATE NOT NULL,
  superseded_by_id UUID REFERENCES candidacies(id),
  change_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_active_candidacies ON candidacies(election_id, political_party_id) WHERE is_current = true;

-- =========================================================
-- 12-15. RESULT REPORTING, EVIDENCE DOCUMENTS & EXTRACTIONS (PHASES 3 & 4)
-- =========================================================
CREATE TABLE result_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evidence_reference_no VARCHAR(32) UNIQUE NOT NULL, -- e.g. 'VTN-2027-LA-00482910'
  user_id UUID NOT NULL REFERENCES users(id),
  election_id UUID NOT NULL REFERENCES elections(id),
  polling_unit_id UUID NOT NULL REFERENCES polling_units(id), -- EXPLICIT per-submission PU ID!
  used_saved_polling_unit BOOLEAN NOT NULL DEFAULT false,
  method submission_method NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',       -- DRAFT, CONFIRMED_RECEIVED, PROCESSING_AI, VERIFIED, FLAGGED_FOR_REVIEW
  manual_accredited_voters INT CHECK (manual_accredited_voters >= 0),
  manual_valid_votes INT CHECK (manual_valid_votes >= 0),
  manual_rejected_votes INT CHECK (manual_rejected_votes >= 0),
  manual_total_votes_cast INT CHECK (manual_total_votes_cast >= 0),
  manual_extra_fields JSONB DEFAULT '{}'::jsonb,     -- Form-template specific fields
  distance_to_pu_meters NUMERIC(9,1),
  location_status location_verification_status NOT NULL DEFAULT 'PERMISSION_UNAVAILABLE',
  manual_vs_ai_status manual_ai_comparison_status NOT NULL DEFAULT 'NOT_APPLICABLE',
  user_confirmed_at TIMESTAMPTZ,
  server_received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  public_share_slug VARCHAR(40) UNIQUE NOT NULL
);

CREATE INDEX idx_submissions_election_pu ON result_submissions(election_id, polling_unit_id)
  WHERE status <> 'DRAFT';

CREATE TABLE result_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES result_submissions(id) ON DELETE RESTRICT,
  storage_worm_key TEXT UNIQUE NOT NULL,             -- Immutable S3 Object-Locked original
  public_preview_url TEXT,                           -- EXIF-scrubbed public display asset
  original_mime_type VARCHAR(60) NOT NULL,           -- image/jpeg, image/png, image/heic, application/pdf
  file_size_bytes BIGINT NOT NULL,
  sha256_hash CHAR(64) NOT NULL,
  perceptual_hash CHAR(16),                          -- pHash for duplicate image detection
  client_quality_warnings JSONB DEFAULT '[]'::jsonb, -- ['BLUR_WARNING', 'LOW_LIGHT', etc.]
  malware_scan_status VARCHAR(24) NOT NULL DEFAULT 'PENDING', -- PENDING, CLEAN, QUARANTINED
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE extracted_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES result_submissions(id) ON DELETE RESTRICT,
  document_id UUID NOT NULL REFERENCES result_documents(id) ON DELETE RESTRICT,
  detected_form_type VARCHAR(30),                    -- e.g. 'FORM_EC8A'
  extracted_pu_code VARCHAR(30),
  extracted_pu_name TEXT,
  accredited_voters INT,
  total_valid_votes INT,
  rejected_votes INT,
  total_votes_cast INT,
  extra_extracted_fields JSONB DEFAULT '{}'::jsonb,
  ocr_engine_version VARCHAR(50) NOT NULL,           -- PaddleOCR + OpenAI Vision version tag
  overall_confidence NUMERIC(4,3) NOT NULL,
  field_confidences JSONB NOT NULL DEFAULT '{}'::jsonb,
  comparison_diff JSONB DEFAULT '{}'::jsonb,         -- Exact diff vs manual entry (never overwrites manual!)
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Normalized Party Vote Entries (Preserves Manual, AI, and Official independently!)
CREATE TABLE party_vote_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID NOT NULL REFERENCES elections(id),
  polling_unit_id UUID REFERENCES polling_units(id),
  submission_id UUID REFERENCES result_submissions(id),
  extracted_result_id UUID REFERENCES extracted_results(id),
  official_result_id UUID,                           -- FK added below
  collation_record_id UUID,                          -- FK added below
  political_party_id INT NOT NULL REFERENCES political_parties(id),
  source vote_record_source NOT NULL,
  votes_numeric INT NOT NULL CHECK (votes_numeric >= 0),
  votes_in_words TEXT,
  confidence NUMERIC(4,3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_party_votes_submission ON party_vote_records(submission_id, source);
CREATE INDEX idx_party_votes_pu_election ON party_vote_records(election_id, polling_unit_id, source);

-- =========================================================
-- 16-19. VERIFICATION, OFFICIAL INEC RESULTS, COLLATION & DISCREPANCIES (PHASES 4 & 6)
-- =========================================================
CREATE TABLE verification_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES result_submissions(id),
  election_id UUID NOT NULL REFERENCES elections(id),
  polling_unit_id UUID NOT NULL REFERENCES polling_units(id),
  verification_actor VARCHAR(20) NOT NULL,           -- 'AI_CONSENSUS' or 'HUMAN_REVIEWER'
  reviewer_user_id UUID REFERENCES users(id),
  decision VARCHAR(40) NOT NULL,                     -- APPROVED, REJECTED, FURTHER_EVIDENCE_REQUESTED, CORROBORATED, CONFLICTING
  independence_score NUMERIC(4,3),
  consensus_report JSONB DEFAULT '{}'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE official_inec_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID NOT NULL REFERENCES elections(id),
  polling_unit_id UUID NOT NULL REFERENCES polling_units(id),
  source_document_url TEXT,
  archived_worm_key TEXT,
  document_sha256 CHAR(64),
  document_version INT NOT NULL DEFAULT 1,           -- Tracks changes across published versions
  accredited_voters INT,
  total_valid_votes INT,
  rejected_votes INT,
  total_votes_cast INT,
  published_at TIMESTAMPTZ,
  ingested_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE collation_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID NOT NULL REFERENCES elections(id),
  collation_level VARCHAR(20) NOT NULL,              -- 'WARD', 'LGA', 'CONSTITUENCY', 'STATE', 'NATIONAL'
  official_form_code VARCHAR(20),                    -- EC8B, EC8C, EC8D, EC8E
  state_id SMALLINT REFERENCES states(id),
  local_government_id INT REFERENCES local_governments(id),
  ward_id INT REFERENCES wards(id),
  constituency_id INT REFERENCES constituencies(id),
  source_document_url TEXT,
  archived_worm_key TEXT,
  document_sha256 CHAR(64),
  accredited_voters INT,
  total_valid_votes INT,
  rejected_votes INT,
  total_votes_cast INT,
  ingested_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE party_vote_records
  ADD CONSTRAINT fk_pvr_official FOREIGN KEY (official_result_id) REFERENCES official_inec_results(id),
  ADD CONSTRAINT fk_pvr_collation FOREIGN KEY (collation_record_id) REFERENCES collation_records(id);

CREATE TABLE discrepancy_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discrepancy_code VARCHAR(32) UNIQUE NOT NULL,      -- e.g. 'DSC-2027-KN-000194'
  election_id UUID NOT NULL REFERENCES elections(id),
  comparison_level VARCHAR(20) NOT NULL,             -- POLLING_UNIT, WARD, LGA, STATE, NATIONAL
  polling_unit_id UUID REFERENCES polling_units(id),
  ward_id INT REFERENCES wards(id),
  local_government_id INT REFERENCES local_governments(id),
  state_id SMALLINT REFERENCES states(id),
  official_inec_result_id UUID REFERENCES official_inec_results(id),
  collation_record_id UUID REFERENCES collation_records(id),
  discrepancy_category VARCHAR(50) NOT NULL,         -- VOTE_TOTAL_CHANGE, MISSING_PU_RECORD, DUPLICATE_RECORD, UNEXPLAINED_DIFF, GEO_MISMATCH, VERSION_CHANGE
  citizen_reported_figures JSONB NOT NULL,
  official_published_figures JSONB NOT NULL,
  party_differences JSONB NOT NULL,                  -- {"APC": -120, "LP": +120, ...}
  supporting_document_ids UUID[] NOT NULL DEFAULT '{}',
  ai_explanation TEXT NOT NULL,                      -- Strictly factual, never concludes "fraud"
  human_review_status VARCHAR(30) NOT NULL DEFAULT 'OPEN_FOR_REVIEW',
  investigation_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================================
-- 20-22. APPEND-ONLY AUDIT EVENTS, REVIEWER QUEUE & NOTIFICATIONS
-- =========================================================
CREATE TABLE audit_events (
  id BIGSERIAL PRIMARY KEY,
  event_uuid UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(id),
  actor_type VARCHAR(24) NOT NULL,                   -- USER, AI_WORKER, REVIEWER, ADMIN, SYSTEM
  entity_table VARCHAR(60) NOT NULL,
  entity_id UUID NOT NULL,
  action VARCHAR(60) NOT NULL,
  previous_state JSONB,
  new_state JSONB,
  prev_event_hash CHAR(64),                          -- Tamper-evident hash chain
  event_hash CHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reviewer_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES result_submissions(id),
  discrepancy_id UUID REFERENCES discrepancy_reports(id),
  reviewer_user_id UUID REFERENCES users(id),
  queue_reason VARCHAR(50) NOT NULL,                 -- CONFLICTING_RESULTS, POOR_QUALITY_DOC, LOW_CONFIDENCE_OCR, SUSPICIOUS_DUPLICATE, PU_ID_CONFLICT
  priority SMALLINT NOT NULL DEFAULT 3,
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING',     -- PENDING, IN_PROGRESS, COMPLETED, ESCALATED
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  notification_type VARCHAR(40) NOT NULL,            -- SUBMISSION_RECEIPT, VERIFICATION_UPDATE, EVIDENCE_REQUEST
  related_submission_id UUID REFERENCES result_submissions(id),
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 3. Enforcement Matrix for the 15 Critical Reporting Rules

Every non-negotiable engineering rule from Section 5 is enforced across UI, API, Database, and AI layers:

| # | Critical Reporting Rule | Concrete Architectural Enforcement |
| :- | :--- | :--- |
| **1** | Submit manual results *without* photos | `submission_method = 'MANUAL_ONLY'` allowed; `result_documents` count $= 0$ permitted; confirmation succeeds immediately. |
| **2** | Upload photos *without* manual figures | `submission_method = 'PHOTO_ONLY'` allowed; `manual_*` columns nullable; Celery queues AI OCR immediately on confirm. |
| **3** | Combined manual + photo upload | `submission_method = 'COMBINED'` (default highlighted tab in UI); triggers automated Manual-vs-AI cross-check. |
| **4** | Auto-retrieve saved polling unit | Reporting page calls `GET /api/v1/users/me/polling-units` and pre-populates primary saved PU in 1 tap. |
| **5** | Choose another polling unit anytime | Toggle `"Choose another polling unit"` sets `result_submissions.polling_unit_id` without mutating `user_polling_units`. |
| **6** | Election type required every time | `result_submissions.election_id` is `NOT NULL` FK; dynamically loads participating `candidacies` & `form_template_schema`. |
| **7** | Unique identifier per submission | UUID primary key + human-readable `evidence_reference_no` (`VTN-2027-...`) + `public_share_slug`. |
| **8** | Preserve every original document | Stored in S3 Object Lock (WORM Compliance Mode) + `ON DELETE RESTRICT` on `result_documents`. |
| **9** | AI never overwrites manual entry | Manual figures live in `result_submissions.manual_*` + `party_vote_records(source='MANUAL_ENTRY')`; AI writes strictly to `extracted_results` + `party_vote_records(source='AI_EXTRACTED')`. |
| **10** | Matching != automatic authenticity | `verification_records` computes `independence_score` via perceptual hash (`pHash`), device/network diversity, and timestamps before marking `CORROBORATED_EVIDENCE`. |
| **11** | Never delete conflicting submissions | `DELETE` revoked via PostgreSQL RLS & triggers on `result_submissions`; Polling Unit Detail Page renders all competing clusters transparently. |
| **12** | Never silently edit/replace original evidence | `BEFORE UPDATE OR DELETE` PostgreSQL trigger blocks mutations on `result_documents.sha256_hash` and `storage_worm_key`. |
| **13** | Every correction logs an audit event | All review/correction actions write before/after JSON snapshots to hash-chained `audit_events`. |
| **14** | Citizen results distinct from official INEC | Separate tables (`result_submissions` vs. `official_inec_results` / `collation_records`) and explicit visual badges on all UI cards & API responses. |
| **15** | Never declare an election winner | Zero winner-projection logic in codebase; AI Assistant system prompt & guardrails refuse "who won?" predictions and cite coverage % only. |

---

## 4. Complete Versioned REST API Specification (`/api/v1`)

All endpoints enforce JSON Schema / Pydantic / Zod validation, cursor pagination (`?cursor=&limit=50`), standard problem-details errors (`RFC 9457`), and tiered rate limiting.

### 4.1 Authentication, User Profile & Saved Polling Units
- `POST /api/v1/auth/oauth/google` - Initiate 1-tap Google OAuth (PKCE) sign-up / sign-in for rapid citizen onboarding.
- `GET /api/v1/auth/callback` - Exchange OAuth PKCE code for session, sync `users` + `user_profiles` (auto-marking Google-verified email), and route new users directly to Saved Polling-Unit onboarding (`/onboarding`).
- `POST /api/v1/auth/register` - Register via email + phone + password; triggers Supabase email & SMS OTP verification.
- `POST /api/v1/auth/login` - Authenticate via email/phone + password or OTP and issue JWT session tokens.
- `GET /api/v1/users/me` - Return `users` + `user_profiles` + verification badge + submission count.
- `GET /api/v1/users/me/polling-units` - List saved `user_polling_units` (primary default first, hydrated with State/LGA/Ward/PU names & codes).
- `POST /api/v1/users/me/polling-units` - Save default polling unit during onboarding or settings.
- `PATCH /api/v1/users/me/polling-units/{id}` - Update saved polling unit preference without affecting past `result_submissions`.

### 4.2 Electoral Geography & Search
- `GET /api/v1/states` — List all 36 States + FCT (CDN cached).
- `GET /api/v1/lgas?state_id={id}` — List LGAs for a state.
- `GET /api/v1/wards?lga_id={id}` — List Registration Areas / Wards for an LGA (includes mapped constituencies).
- `GET /api/v1/polling-units?ward_id={id}` — List Polling Units in a Ward with official INEC codes and coordinates.
- `GET /api/v1/polling-units/search?q={query}&state_id=&lga_id=` — Fast trigram + exact code search (`24-08-05-012` or PU name).

### 4.3 Elections, Political Parties & Versioned Candidates
- `GET /api/v1/elections?year=2027&category=&state_id=` — Active elections and their `form_template_schema`.
- `GET /api/v1/elections/{id}/parties` — **Only** political parties participating in election `{id}` (never assumes universal participation).
- `GET /api/v1/elections/{id}/candidates?include_history=false` — Current participating candidates (`candidacies.is_current = true`), with optional historical substitution audit log.
- `GET /api/v1/parties` — Full directory of registered political parties, acronyms, logos, and history.
- `GET /api/v1/candidates?election_year=&party_id=&state_id=&position=` — Searchable national candidate directory with official source links.

### 4.4 Result Reporting Engine (Acknowledge First, Process Async)
- `POST /api/v1/submissions` — Initialize submission (`election_id`, explicit `polling_unit_id`, `method`, optional `manual_*` figures & `party_votes`, optional GPS metadata). Runs non-destructive dynamic form math validation.
- `POST /api/v1/submissions/{id}/documents` — Obtain presigned S3 upload target / finalize uploaded JPEG, PNG, HEIC, or PDF document(s) with client `sha256_hash` and quality preview metadata.
- `POST /api/v1/submissions/{id}/confirm` — User attests to confirmation summary; transitions status to `CONFIRMED_RECEIVED`, generates `evidence_reference_no` + `public_share_slug`, writes `audit_events`, and enqueues Celery AI job.
- `GET /api/v1/submissions/{id}` — Retrieve submission receipt, verification status, manual entry, and (once ready) AI extraction comparison.
- `GET /api/v1/users/me/submissions` — Paginated history of user's submitted reports and receipts.

### 4.5 Public Dashboard, Map, Verification & Discrepancies
- `GET /api/v1/results?election_id=&status=` — National reporting summary, coverage metrics, verification breakdown, and GeoJSON/vector-tile cluster feed.
- `GET /api/v1/results/state/{id}?election_id=` — State-level reporting coverage, LGA breakdown, and official comparison summary.
- `GET /api/v1/results/lga/{id}?election_id=` — LGA-level ward coverage and evidence rollups.
- `GET /api/v1/results/polling-unit/{id}?election_id=` — Complete Polling-Unit Detail payload: PU info, citizen consensus & competing clusters, all redacted original documents, AI assessment, submission timeline, official INEC record, and discrepancy history (+ `?format=evidence_bundle` downloadable ZIP/PDF report).
- `GET /api/v1/verification/{submission_id}` — Detailed Manual-vs-AI comparison status, independence evaluation, and human review audit log.
- `GET /api/v1/discrepancies?election_id=&state_id=&lga_id=&category=` — Filterable discrepancy feed across PU, Ward, LGA, State, and National collation levels.
- `GET /api/v1/discrepancies/{id}` — Full discrepancy dossier (`citizen_reported_figures`, `official_published_figures`, `party_differences`, supporting documents, neutral `ai_explanation`, `investigation_history`).

### 4.6 Grounded AI Election Assistant & Reviewer Operations
- `POST /api/v1/assistant/query` — Natural-language analytical query endpoint powered by OpenAI function-calling over read-only SQL views (returns grounded answer, structured data table/chart spec, cited `polling_unit` / `discrepancy` IDs, and explicit data-completeness disclaimers).
- `GET /api/v1/reviews/queue` & `POST /api/v1/reviews/{assignment_id}/decision` — RBAC-protected Independent Reviewer workflow (`APPROVE`, `REJECT`, `REQUEST_EVIDENCE`).

---

## 5. Deep-Dive: AI Processing, Verification & Election Assistant (Phases 4, 6 & 7)

### 5.1 AI Document Processing Pipeline (`apps/ai-service`)
1. **Ingestion & Format Normalization:** Converts iOS `HEIC` (`pillow-heif`) and multi-page `PDF` (`pypdfium2`) into canonical lossless analysis frames while keeping the original file untouched in WORM storage; runs ClamAV stream scan.
2. **OpenCV Quality & Geometry Engine:** Evaluates Laplacian sharpness, exposure histogram, document 4-corner contour completeness, perspective homography deskew, and CLAHE illumination normalization.
3. **Hybrid OCR + OpenAI Vision Extraction:**
   - **PaddleOCR** extracts table grid coordinates, printed form headers (`Form EC8A`–`EC8E`), Polling Unit code, and raw text tokens.
   - **OpenAI Vision API (model set via `OPENAI_VISION_MODEL`, Structured Outputs)** receives the deskewed document + PaddleOCR layout hints and outputs a strict JSON schema capturing party acronyms, numeric votes, handwritten word totals, accredited voters, valid/rejected/total votes, and stamp/signature presence.
4. **Manual-vs-AI Reconciliation:** Compares `party_vote_records(MANUAL_ENTRY)` vs `party_vote_records(AI_EXTRACTED)` without mutating either:
   - Exact match across all fields → `EXACT_MATCH`
   - Minor 1-party OCR low-confidence match → `PARTIAL_MATCH` + `HUMAN_REVIEW_REQUIRED`
   - Divergent figures → `NUMERICAL_DISCREPANCY` + `HUMAN_REVIEW_REQUIRED`
   - Header PU code != `result_submissions.polling_unit_id` → `POLLING_UNIT_MISMATCH` + `HUMAN_REVIEW_REQUIRED`
   - Severe blur/occlusion → `DOCUMENT_UNREADABLE`
5. **Independence-Aware Multi-Submission Consensus:** Groups by `(election_id, polling_unit_id)`. Evaluates `perceptual_hash` Hamming distance, ORB camera-angle homography variance, submission timestamp spread, user/device diversity, and optional GPS status so 50 re-uploads of a single WhatsApp image are recognized as **1 single capture shared 50 times**, not 50 independent eyewitnesses.

### 5.2 Grounded Conversational AI Election Assistant (Phase 7)
To ensure the AI Assistant (`POST /api/v1/assistant/query`) never hallucinates election numbers or declares winners:
- **Zero Free-Form Number Generation:** The assistant uses deterministic read-only tool functions (`get_national_coverage`, `get_state_lga_summary`, `list_conflicting_polling_units`, `get_candidates_by_election`, `compare_citizen_vs_inec`, `list_missing_evidence_pus`).
- **Mandatory Citation & Completeness Banner:** Every assistant response returns structured `citations[]` (linking directly to `/results/polling-unit/{id}` or `/discrepancies/{id}`) and injects an automatic coverage disclaimer (e.g., *"Based on citizen submissions from 3,412 of 4,874 polling units (70.0%) in Kano State; 418 records are currently awaiting verification."*).

---

## 6. Phased Execution Plan & 15-Week Engineering Schedule (Phases 0 – 9)

```mermaid
flowchart TD
    P0["Phase 0 (Week 1): Product Discovery, Wireframes, DB/API/AI/Security Specs"] --> P1["Phase 1 (Weeks 1-2): National Electoral DB & Official INEC Ingestion"]
    P1 --> P2["Phase 2 (Weeks 3-4): Supabase Auth, Profiles & Saved Polling Units"]
    P2 --> P3["Phase 3 (Weeks 5-7): Result Reporting Engine (Manual, Photo & Combined + Receipts)"]
    P3 --> P4["Phase 4 (Weeks 8-9): AI OCR (PaddleOCR + OpenCV + OpenAI) & Human Review Queue"]
    P4 --> P5["Phase 5 (Weeks 10-11): Public Dashboard, Drill-Downs & Mapbox/OSM Map"]
    P5 --> P6["Phase 6 (Week 12): Official INEC Ingestion & Multi-Tier Discrepancy Engine"]
    P6 --> P7["Phase 7 (Week 13): Grounded AI Election Assistant & Coverage Analytics"]
    P7 --> P8["Phase 8 (Week 14): Security Hardening, Load/Queue Chaos Testing & Independent Audit"]
    P8 --> P9["Phase 9 (Week 15 + Pre-2027): Multi-State Pilot, Nationwide Prep & Election Command Centre"]
```

### Detailed Sprint-by-Sprint Execution Matrix

| Schedule | Phase | Core Engineering Deliverables & Exit Gate | Priority Alignment |
| :--- | :--- | :--- | :--- |
| **Weeks 1–2** | **Phase 0 & Phase 1:** Discovery + National Electoral Data Infrastructure | Monorepo (`apps/web`, `apps/api` / `apps/ai-service`, `packages/db`), CI/CD, UI wireframes; Python INEC data ingester loading 36 States + FCT, 774 LGAs, ~8,809 Wards, ~176,846 Polling Units, Parties, and versioned `candidacies`; public Geography/Party/Candidate search APIs live. | Foundation |
| **Weeks 3–4** | **Phase 2:** Auth, Profiles & Saved Polling Units | Supabase Auth (**1-tap Google OAuth**, Email/Password, and Phone OTP), `users` / `user_profiles` / `user_polling_units`, onboarding saved-PU selector, 1-tap *"Use saved polling unit"* vs *"Choose another polling unit"* toggle, optional supplementary GPS capture. | Priority 2 (Reporting Simplicity) |
| **Weeks 5–7** | **Phase 3:** Election Result Reporting Engine *(Working Reporting MVP Milestone)* | Election-specific form templates (`Presidential`, `Governorship`, `Senatorial`, `House of Reps`, `State Assembly`); Manual, Photo-only (JPEG/PNG/HEIC/PDF + client blur/dark/crop preview checks), and Combined workflows; non-destructive math validator; Confirmation summary; WORM S3 upload + SHA-256 Submission Receipt & shareable link. | **Priority 1 (Evidence Preservation)** & **Priority 2** |
| **Weeks 8–9** | **Phase 4:** AI Document Processing & Verification | Redis + Celery worker pool, ClamAV scan, OpenCV deskew, PaddleOCR + OpenAI Vision `Form EC8A` extractor, Manual-vs-AI comparator, independence-weighted multi-submission consensus report, and RBAC Human Review Portal (`reviewer_assignments`). | **Priority 3 (AI-Assisted Verification)** |
| **Weeks 10–11** | **Phase 5:** Public Election Dashboard & Interactive Map | National → State → LGA → Ward → Polling-Unit Detail pages (`DESIGN.md` `EvidenceStream` & Nigerian green-and-white tokens); OpenStreetMap + MapLibre GL 5-state clustered map; side-by-side evidence viewer; downloadable polling-unit evidence packages; Edge CDN caching. | **Priority 4 (Public Transparency)** |
| **Week 12** | **Phase 6:** INEC Comparison & Discrepancy Engine | `official_inec_results` & `collation_records` (`EC8A`–`EC8E`) ingestion; automated reconciliation across PU, Ward, LGA, State, and National tiers; `discrepancy_reports` with unique IDs, party deltas, and neutral AI explanations. | **Priority 5 (Official Reconciliation)** |
| **Week 13** | **Phase 7:** AI Election Assistant & Analytics | `/api/v1/assistant/query` grounded OpenAI assistant with read-only analytical tools, mandatory evidence citations, and missing-data disclaimers; State/LGA coverage & discrepancy distribution charts. | Analytics & Research Access |
| **Week 14** | **Phase 8:** Security, Performance & Independent Audit | Load tests simulating high concurrency, slow/interrupted 2G uploads, and Celery queue backpressure (verifying immediate upload acknowledgement before AI runs); hash-chained `audit_events` verification; external AppSec, infra, AI accuracy, and NDPA legal audits. | **Priority 6 (Nationwide Scalability)** |
| **Week 15 (+ Pre-2027)** | **Phase 9:** Pilot Deployment & Operational Rollout | Multi-state pilot with historical/simulated `Form EC8A` sheets; reviewer training; latest 2027 INEC PU & candidate sync; Election-Day Operational Command Centre runbooks (availability, upload queues, escalation, incident response). | Nationwide Operational Readiness |

---

## 7. Monorepo Structure & Independent Scaling Topology

```text
vote_trace/
├── .agents/AGENTS.md                     # Workspace context rules
├── index.json                            # Structural repository map
├── architecture.md                       # System architecture & runtime behavior
├── DESIGN.md                             # Editorial dark + Nigerian green-and-white design system
├── IMPLEMENTATION_PLAN.md                # Unified master implementation specification
├── apps/
│   ├── web/                              # Next.js + React + TypeScript + Tailwind + shadcn/ui (PWA)
│   │   ├── src/app/
│   │   │   ├── (auth)/                   # Register, Login, Email/Phone OTP, Saved PU Onboarding
│   │   │   ├── (reporting)/submit/       # Saved PU selector + Manual / Photo / Combined wizard + Receipt
│   │   │   ├── (public)/                 # National, State, LGA, Ward, PU Detail, Map, Parties, Candidates
│   │   │   ├── (public)/discrepancies/   # Public Discrepancy Explorer & Dossiers
│   │   │   ├── (public)/assistant/       # Grounded AI Election Assistant UI
│   │   │   ├── (reviewer)/review/        # Human Verification Queue & Audit Trail UI
│   │   │   └── api/v1/                   # Next.js BFF / Edge-cached public read endpoints
│   │   └── src/components/ui/            # shadcn/ui + election form templates + image quality guard
│   │
│   └── backend-ai/                       # Python FastAPI + Celery + Redis + PaddleOCR + OpenCV + OpenAI
│       ├── app/
│       │   ├── api/v1/                   # FastAPI ingestion, verification, official sync & assistant endpoints
│       │   ├── workers/                  # Celery tasks: malware_scan, ocr_extract, reconcile, discrepancy_scan
│       │   ├── cv_ocr/                   # HEIC/PDF converter, OpenCV quality/deskew, PaddleOCR + OpenAI Vision
│       │   ├── reconciliation/           # Manual-vs-AI, Multi-submission independence, INEC PU-to-National diff
│       │   ├── assistant/                # Citation-locked OpenAI tool-calling analytics agent
│       │   └── ingestion/                # Official INEC Geography, Parties, Versioned Candidacies & IReV importer
│       └── tests/
│
├── packages/
│   ├── db/                               # Supabase migrations (22 core tables), RLS policies, audit triggers, seeders
│   └── shared/                           # Shared OpenAPI / Zod / TypeScript schemas & form validation rules
└── infra/
    ├── docker-compose.yml                # Local Postgres/PostGIS, Redis, MinIO (S3 WORM), FastAPI, Celery
    └── github-workflows/                 # Automated lint, typecheck, test, security scan & cloud deploy CI/CD
```

---

## 8. Database Hardening: Immutability, Audit Chain, RLS, Revisions & Private Data

> [!NOTE]
> This section is applied as `packages/db/migrations/0002_hardening.sql`, after the core schema in Section 2.2. The core schema now totals **22 core tables + 3 supporting tables** (`constituencies`, `submission_revisions`, `private_security.submission_location`). The raw GPS columns that were on `result_submissions` have moved to the private table below.

```sql
-- =========================================================
-- A. SUPPORTING TABLES
-- =========================================================
-- Rule 13: corrections never overwrite; every change is a new revision.
CREATE TABLE submission_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES result_submissions(id) ON DELETE RESTRICT,
  revision_no INT NOT NULL,
  changed_by UUID NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  previous_snapshot JSONB NOT NULL,
  new_snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (submission_id, revision_no)
);

-- Personal data (NDPA 2023): never exposed through public roles.
CREATE SCHEMA IF NOT EXISTS private_security;
REVOKE ALL ON SCHEMA private_security FROM anon, authenticated;

CREATE TABLE private_security.submission_location (
  submission_id UUID PRIMARY KEY REFERENCES result_submissions(id) ON DELETE RESTRICT,
  gps_encrypted BYTEA,                   -- envelope-encrypted {lat,lng}; KMS-managed key
  encryption_key_id TEXT,
  accuracy_meters NUMERIC(8,1),
  device_fingerprint_hash CHAR(64),      -- keyed HMAC, per-election key; not reversible
  ip_asn_hash CHAR(64),                  -- keyed HMAC of ASN/subnet
  captured_at TIMESTAMPTZ,
  consent_text_version TEXT,             -- which location explanation the user saw
  consent_at TIMESTAMPTZ,
  purged_at TIMESTAMPTZ,
  purge_reason TEXT
);
-- Public tables keep only distance_to_pu_meters + location_status.
-- Raw coordinates and device hashes are purged 90 days after the election unless a legal hold applies (Section 14.5).

-- =========================================================
-- B. CONSTRAINTS REPLACING FREE-TEXT STATUS COLUMNS
-- =========================================================
ALTER TABLE result_submissions ADD CONSTRAINT chk_submission_status
  CHECK (status IN ('DRAFT','CONFIRMED_RECEIVED','PROCESSING_AI','VERIFIED','FLAGGED_FOR_REVIEW'));
ALTER TABLE verification_records ADD CONSTRAINT chk_verification_actor
  CHECK (verification_actor IN ('AI_CONSENSUS','HUMAN_REVIEWER'));
ALTER TABLE verification_records ADD CONSTRAINT chk_verification_decision
  CHECK (decision IN ('APPROVED','REJECTED','FURTHER_EVIDENCE_REQUESTED','CORROBORATED','CONFLICTING'));
ALTER TABLE discrepancy_reports ADD CONSTRAINT chk_discrepancy_review_status
  CHECK (human_review_status IN ('OPEN_FOR_REVIEW','UNDER_INVESTIGATION','EXPLAINED','ESCALATED','CLOSED'));
ALTER TABLE result_documents ADD CONSTRAINT chk_malware_scan
  CHECK (malware_scan_status IN ('PENDING','CLEAN','QUARANTINED'));

-- =========================================================
-- C. IMMUTABILITY TRIGGERS (Rules 8, 11, 12, 13)
-- =========================================================
CREATE OR REPLACE FUNCTION forbid_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Immutable record: % on % is not permitted', TG_OP, TG_TABLE_NAME;
END $$;

-- audit_events and revisions are strictly append-only
CREATE TRIGGER trg_audit_events_immutable
  BEFORE UPDATE OR DELETE ON audit_events FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER trg_audit_events_no_truncate
  BEFORE TRUNCATE ON audit_events FOR EACH STATEMENT EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER trg_revisions_immutable
  BEFORE UPDATE OR DELETE ON submission_revisions FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

-- party vote rows (manual, AI, official) are written once and never edited
CREATE TRIGGER trg_party_votes_immutable
  BEFORE UPDATE OR DELETE ON party_vote_records FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

-- original documents: no delete, no change to identity/hash/storage key
CREATE OR REPLACE FUNCTION guard_result_documents() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Original evidence documents cannot be deleted';
  END IF;
  IF NEW.sha256_hash IS DISTINCT FROM OLD.sha256_hash
     OR NEW.storage_worm_key IS DISTINCT FROM OLD.storage_worm_key
     OR NEW.submission_id IS DISTINCT FROM OLD.submission_id
     OR NEW.original_mime_type IS DISTINCT FROM OLD.original_mime_type
     OR NEW.file_size_bytes IS DISTINCT FROM OLD.file_size_bytes THEN
    RAISE EXCEPTION 'Original evidence metadata is immutable';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_result_documents_guard
  BEFORE UPDATE OR DELETE ON result_documents FOR EACH ROW EXECUTE FUNCTION guard_result_documents();

-- submissions: never deleted; after confirmation the reported facts are frozen.
-- Corrections go to submission_revisions, never an in-place edit.
CREATE OR REPLACE FUNCTION guard_result_submissions() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Submissions cannot be deleted, including conflicting ones';
  END IF;
  IF OLD.status <> 'DRAFT' AND (
       NEW.user_id IS DISTINCT FROM OLD.user_id
    OR NEW.election_id IS DISTINCT FROM OLD.election_id
    OR NEW.polling_unit_id IS DISTINCT FROM OLD.polling_unit_id
    OR NEW.evidence_reference_no IS DISTINCT FROM OLD.evidence_reference_no
    OR NEW.server_received_at IS DISTINCT FROM OLD.server_received_at
    OR NEW.manual_accredited_voters IS DISTINCT FROM OLD.manual_accredited_voters
    OR NEW.manual_valid_votes IS DISTINCT FROM OLD.manual_valid_votes
    OR NEW.manual_rejected_votes IS DISTINCT FROM OLD.manual_rejected_votes
    OR NEW.manual_total_votes_cast IS DISTINCT FROM OLD.manual_total_votes_cast
    OR NEW.manual_extra_fields IS DISTINCT FROM OLD.manual_extra_fields) THEN
    RAISE EXCEPTION 'Confirmed submission is frozen; create a submission_revisions record instead';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_result_submissions_guard
  BEFORE UPDATE OR DELETE ON result_submissions FOR EACH ROW EXECUTE FUNCTION guard_result_submissions();

-- hash-chained audit log (Rule 13). The advisory lock serialises inserts so the
-- chain stays linear; expected load (~tens of events/sec) is well within limits.
CREATE OR REPLACE FUNCTION audit_events_chain() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE prev CHAR(64);
BEGIN
  PERFORM pg_advisory_xact_lock(727001);
  SELECT event_hash INTO prev FROM audit_events ORDER BY id DESC LIMIT 1;
  NEW.prev_event_hash := prev;
  NEW.event_hash := encode(extensions.digest(
      coalesce(prev,'GENESIS') || NEW.event_uuid::text || NEW.actor_type
      || NEW.entity_table || NEW.entity_id::text || NEW.action
      || coalesce(NEW.previous_state::text,'') || coalesce(NEW.new_state::text,'')
      || NEW.created_at::text, 'sha256'), 'hex');
  RETURN NEW;
END $$;
CREATE TRIGGER trg_audit_events_chain
  BEFORE INSERT ON audit_events FOR EACH ROW EXECUTE FUNCTION audit_events_chain();

-- =========================================================
-- D. DERIVED VERIFICATION STATE (uses pu_verification_state)
-- =========================================================
-- A polling unit with no rows here has state NO_SUBMISSIONS (API left-joins
-- polling_units). CONFLICTING outranks CORROBORATED so disagreement is never hidden (Rule 11).
CREATE VIEW v_polling_unit_verification AS
SELECT s.election_id, s.polling_unit_id,
       count(*) AS submission_count,
       CASE
         WHEN bool_or(v.decision = 'CONFLICTING') THEN 'CONFLICTING_SUBMISSIONS'
         WHEN bool_or(v.decision = 'CORROBORATED') THEN 'CORROBORATED_EVIDENCE'
         WHEN bool_or(s.status IN ('PROCESSING_AI','FLAGGED_FOR_REVIEW')) THEN 'UNDER_VERIFICATION'
         ELSE 'SUBMISSION_RECEIVED'
       END::pu_verification_state AS state
FROM result_submissions s
LEFT JOIN verification_records v ON v.submission_id = s.id
WHERE s.status <> 'DRAFT'
GROUP BY s.election_id, s.polling_unit_id;

-- =========================================================
-- E. ROW-LEVEL SECURITY
-- =========================================================
ALTER TABLE users                ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_polling_units   ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications        ENABLE ROW LEVEL SECURITY;
ALTER TABLE result_submissions   ENABLE ROW LEVEL SECURITY;
ALTER TABLE result_documents     ENABLE ROW LEVEL SECURITY;
ALTER TABLE extracted_results    ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events         ENABLE ROW LEVEL SECURITY;  -- no policy = denied to anon/authenticated
ALTER TABLE reviewer_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY own_user    ON users              FOR SELECT USING (id = auth.uid());
CREATE POLICY own_profile ON user_profiles      FOR ALL    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_saved   ON user_polling_units FOR ALL    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_notif   ON notifications      FOR SELECT USING (user_id = auth.uid());

-- Owners see their own submissions; there is NO update/delete policy for clients.
-- Writes go through the API (service role), which writes audit_events in the same transaction.
CREATE POLICY own_submissions ON result_submissions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY own_documents   ON result_documents   FOR SELECT USING (
  submission_id IN (SELECT id FROM result_submissions WHERE user_id = auth.uid()));

-- Public reads go through a sanitized view (no user_id, no GPS, no device data).
CREATE VIEW public_submissions AS
SELECT id, evidence_reference_no, election_id, polling_unit_id, method, status,
       manual_accredited_voters, manual_valid_votes, manual_rejected_votes,
       manual_total_votes_cast, location_status, manual_vs_ai_status,
       server_received_at, public_share_slug
FROM result_submissions WHERE status <> 'DRAFT';
GRANT SELECT ON public_submissions, v_polling_unit_verification TO anon, authenticated;

-- Reviewers/auditors: role claim from the JWT app_metadata
CREATE POLICY reviewer_read ON result_submissions FOR SELECT USING (
  (auth.jwt() -> 'app_metadata' ->> 'role') IN ('INDEPENDENT_REVIEWER','AUDITOR','ADMIN'));
CREATE POLICY auditor_audit_read ON audit_events FOR SELECT USING (
  (auth.jwt() -> 'app_metadata' ->> 'role') IN ('AUDITOR','ADMIN'));
```

**Automated tests required for this section (Phase 8 exit gate):** UPDATE/DELETE on each guarded table fails; a confirmed submission's `polling_unit_id` cannot change; deleting a conflicting submission fails; tampering with any `audit_events` row breaks the recomputed chain; `anon` cannot read `private_security.*`, `audit_events`, or another user's submissions.

---

## 9. Offline-First Capture & Evidence Integrity

### 9.1 PWA capture on poor networks
- The Next.js PWA is installable. A service worker pre-caches the saved polling unit, its ward's polling-unit list, and the form template for the selected election.
- **Capture and confirm offline.** Each report is built in IndexedDB, the document's SHA-256 is computed in the browser (WebCrypto) at capture time, and the report waits in an outbox.
- A background-sync queue uploads when connectivity returns. Uploads are resumable (chunked/multipart presigned URLs) so interrupted 2G uploads continue rather than restart.
- The UI shows an honest state: *Saved on this device*, *Uploading*, *Received by server*. A citizen only receives the official receipt (Section 3 rule 7) once the server has stored the evidence.
- Clients upload straight to object storage via presigned URL; app servers never proxy image bytes. The server **acknowledges and stores first, then enqueues AI** (Phase 8 requirement).

### 9.2 Integrity chain
1. Client SHA-256 is compared with the server-recomputed SHA-256 on commit. A mismatch rejects the upload and asks for a retry; the bad copy is never stored as evidence.
2. Originals are written to object storage with **Object Lock (compliance mode)**; retention is a minimum of seven years (Section 14.2), subject to legal review.
3. Hashes of newly stored documents and `audit_events` checkpoints are batched into a **Merkle tree** on a schedule. The root is timestamped with an **RFC 3161** trusted timestamp authority and published, so any third party can prove a document existed at time *T* unchanged.
4. Audit checkpoints (latest `event_hash`) are copied to an independent backup location outside the primary database account (Phase 8 "independent backups and integrity checkpoints").
5. Public images are re-encoded derivatives with EXIF/GPS/device metadata stripped. The original stays in the locked bucket.

---

## 10. AI Extraction Rules & Multi-Submission Consensus

### 10.1 Extraction checks on Form EC8A
Each party row on the form records votes in **figures and in words**. The extractor reads both independently and records both in `party_vote_records.votes_numeric` and `votes_in_words`.

| Check | Result when it fails |
| :--- | :--- |
| Words value ≠ figures value for a party | `HUMAN_REVIEW_REQUIRED`; flag possible alteration; keep both readings |
| Party figures do not sum to total valid votes | Preserve as written; flag `ARITHMETIC_SUM_ERROR` |
| Valid + rejected ≠ total votes cast | Preserve as written; flag for review |
| Total votes cast > accredited voters | Preserve as written; flag `OVER_VOTING_EXCEEDS_ACCREDITED` |
| Header polling-unit code ≠ selected polling unit | `POLLING_UNIT_MISMATCH` |
| Form type or election colour band ≠ selected election | Flag; never silently reclassify |
| Overall or field confidence below threshold | `HUMAN_REVIEW_REQUIRED` |

A sheet whose own arithmetic is wrong is **evidence of what was announced**. It is recorded and flagged, never corrected by the platform.

### 10.2 Independence-aware consensus (Phase 4.4)
Submissions for the same `(election_id, polling_unit_id)` are first grouped into **observation clusters** so that re-shares do not look like separate witnesses:
- Same SHA-256, or perceptual-hash Hamming distance ≤ 6, or a feature-match inlier ratio above threshold = the **same photograph** = one cluster.
- Clearly different camera angle or lighting of the same sheet = a **separate observation**.

Each cluster gets an evidence weight from objective signals only:

$$w = a_{\text{prox}} \cdot a_{\text{time}} \cdot a_{\text{quality}} \cdot a_{\text{diversity}}$$

- `a_prox`: location status (near the unit vs. unavailable vs. far). Unavailable location lowers weight only mildly, because many citizens will decline GPS and that is not suspicious.
- `a_time`: capture time plausible for the post-announcement window.
- `a_quality`: image quality; a detected photograph-of-a-screen is heavily down-weighted.
- `a_diversity`: down-weights bursts of submissions sharing one device fingerprint or network.

Agreement for a tally is the weight share of the clusters that report it. Status mapping:

| Condition | Verification result |
| :--- | :--- |
| One independent cluster | `SUBMISSION_RECEIVED` ("single report, not yet corroborated") |
| Two or more clusters agree, with real diversity | `CORROBORATED_EVIDENCE` |
| Clusters disagree | `CONFLICTING_SUBMISSIONS`; all clusters shown side by side |
| Matching figures but one cluster only | Never shown as independently verified (Rule 10) |

Matching submissions are **corroboration, not proof of authenticity**. Minority and conflicting submissions stay permanently visible.

---

## 11. Discrepancy Taxonomy (Phase 6.3)

| Category (`discrepancy_category`) | Trigger | Level |
| :--- | :--- | :--- |
| `VOTE_TOTAL_CHANGE` | Official party or total figures differ from citizen consensus | PU, Ward, LGA, State, National |
| `MISSING_PU_RECORD` | Citizen evidence exists; official record absent after the expected publication window | PU |
| `DUPLICATE_RECORD` | Two official records for one polling unit and election | PU |
| `UNEXPLAINED_DIFF` | Roll-up of lower-level citizen records exceeds or falls short of the official collation figure | Ward and above |
| `GEO_MISMATCH` | Official record's polling-unit or ward code does not match the geography database | PU, Ward |
| `VERSION_CHANGE` | Official document re-published with different figures (`official_inec_results.document_version`) | PU and above |
| `ILLEGIBLE_OFFICIAL_UPLOAD` | Official document is unreadable or does not match the polling unit | PU |

Language rules: every record carries a neutral `ai_explanation` that states the numeric difference and its possible benign causes (transcription, partial coverage, late correction). The system **never labels a discrepancy as fraud**. Partial-coverage roll-ups are compared only where citizen coverage makes the comparison valid (for example, citizen totals already exceeding an official ward total) and are labelled with their coverage percentage.

---

## 12. Downloadable Evidence Reports (Brief Objective 11)

`GET /api/v1/results/polling-unit/{id}?format=evidence_bundle` (and the equivalent ward and LGA scopes) generates a signed package containing:
- Original documents from the locked bucket, with a `SHA-256` manifest.
- The Merkle inclusion proof and the RFC 3161 timestamp token for each document.
- Citizen figures, AI extraction, official figures and the per-party differences, with the audit-event excerpt for every action.
- A technical integrity statement describing the system, its controls and its logs, suitable to accompany a certificate under **Section 84 of the Evidence Act 2011**. Counsel must confirm form and signatory.
- A small offline verifier (script or web page) that recomputes the hashes and checks the chain without trusting the platform's database.

---

## 13. Privacy, Identity & AI Data-Handling Policy

**Identity policy (decision applied in this plan):** registration with an email or a phone number is required to submit, as the roadmap specifies. To protect citizens:
- Public pages, public APIs and `public_submissions` never show a user ID, display name, contact detail, device data or raw coordinates.
- The reporter's identity is visible only to authorised auditors, and disclosed externally only under lawful process.
- No NIN or national ID is collected. Phone numbers are stored only to deliver OTP and for abuse control.
- The public share link exposes the submission, not the person.

**Raw GPS and device data** live only in `private_security.submission_location` and are purged 90 days after the election unless a legal hold applies (Section 14.5). The public record keeps only distance and a location status.

**AI vendor handling:** images sent to the OpenAI API must use zero-data-retention or equivalent no-training terms confirmed in the contract before any real result sheet is processed. The model name is configuration (`OPENAI_VISION_MODEL`), not hard-coded, and the extraction prompt and model version are recorded on every `extracted_results` row (`ocr_engine_version`). A self-hosted vision model remains the fallback if those terms cannot be met.

**Compliance:** run a Data Protection Impact Assessment under NDPA 2023 and complete a legal review before pilot (Phase 8).

---

## 14. Final Architectural Decisions

These decisions resolve the five outstanding questions from the previous review. They supersede the earlier "Open Decisions" list and are reflected in the schema, API, storage configuration and operations below.

| No. | Decision area | Adopted decision |
| :-- | :--- | :--- |
| 1 | Guest submissions | Mandatory registration for result submissions; public browsing remains open |
| 2 | Evidence storage | AWS S3 with versioning and Object Lock Compliance mode |
| 3 | Evidence retention | Seven-year minimum proposed retention for confirmed election evidence, subject to legal review |
| 4 | Map provider | OpenStreetMap data with MapLibre |
| 5 | AI hosting | Hybrid: PaddleOCR, OpenCV, OpenAI under approved zero-retention terms, and self-hosted open-weight models where appropriate |
| 6 | Raw GPS retention | 90 days after the relevant election, subject to active investigation or legal hold |
| 7 | Device hash retention | 90 days after the relevant election, subject to active investigation or legal hold |

### 14.1 Guest Submissions and Authentication
- Users must authenticate before creating a **confirmed** result submission. Registration prioritizes fast, low-friction onboarding: **1-tap Google Sign-Up / Sign-In (OAuth 2.0 PKCE)** alongside email/password and phone OTP verification.
- Google OAuth sign-ups automatically populate `users` (with pre-verified email timestamp) and `user_profiles`, routing first-time citizens straight to Saved Polling-Unit selection while keeping all personal identifiers strictly hidden from public pages and public APIs.
- Anonymous visitors can use public dashboards, maps, published reports and electoral information without registering.
- A saved polling-unit profile is a convenience. It is **not** proof of physical presence at that polling unit.

### 14.2 Evidence Storage and Retention
Confirmed evidence is stored in versioned S3 with Object Lock **Compliance** mode, subject to legal, contractual and operational approval. Originals are preserved; corrections, reprocessing and verification updates create new records.

| Data | Retention |
| :--- | :--- |
| Confirmed election evidence and audit history | 7 years minimum, subject to legal review |
| Unconfirmed drafts | 30 days after last activity |
| Temporary processing files | 30 days maximum |
| Evidence under legal hold | Until formally released |

Public access to evidence is controlled independently of storage retention.

**Storage layout that follows from these decisions**

| Bucket | Purpose | Configuration |
| :--- | :--- | :--- |
| `evidence` (own AWS account) | Confirmed originals | Versioning on; Object Lock Compliance with default 7-year retention; SSE-KMS; block public access; replicated to a second Object Lock bucket in another region |
| `staging` | Draft uploads and temporary processing files | SSE-KMS; lifecycle expiry at 30 days; block public access |
| `public-derivatives` | EXIF-stripped preview copies served by CDN | Can be removed or replaced at any time without touching `evidence` |

- A file is written to `evidence` only when its submission is **confirmed**, after the malware scan, so nothing unconfirmed or infected is ever locked. Drafts live in `staging` and expire.
- Compliance mode cannot be shortened or removed, even by the account root user, until retention ends. If content that must not be retained (for example unlawful material) is uploaded and confirmed, it cannot be deleted. The recourse is to set `public_access_state` to `TAKEN_DOWN` and restrict internal access. The legal review must approve this procedure and the 7-year period against NDPA 2023 data-minimisation duties before launch.
- A legal hold sets the S3 **Legal Hold** flag on the affected objects (independent of retention dates) and a row in `legal_holds`. Release removes both.

### 14.3 Mapping Infrastructure
- MapLibre GL with OpenStreetMap data. A tile host (hosted provider or self-hosted vector tiles) is chosen on usage, availability, coverage, licensing and cost, and is kept behind the CDN so it can be swapped.
- The map layer supports polling-unit points, ward, LGA and state boundaries, submission density and discrepancy overlays. Official polling-unit coordinates come from the electoral database, not from OSM.

### 14.4 AI Infrastructure
- PaddleOCR and OpenCV prepare images and extract layout and text.
- OpenAI services may support document interpretation and the election assistant, **only** under approved zero-retention terms and after data-protection review.
- Self-hosted open-weight vision models handle workloads that need tighter control of data. A routing setting (`AI_PROVIDER_POLICY`) chooses the provider per workload, so a document-processing job can be moved off OpenAI without code changes.
- Deterministic application code performs all arithmetic validation and consistency rules. Models never decide these.
- AI output is a recommendation or an extraction that needs validation. AI never silently modifies an original submission, never certifies a result, and never declares malpractice.

### 14.5 GPS and Device Identifier Retention
Raw GPS and device identifiers are sensitive security-related personal data. Default retention is **90 days after the relevant election**; exceptions apply only for an active investigation, a documented security incident or a valid legal hold.

The system will:
- Collect the minimum, and explain location collection to the user before asking (consent text version is recorded).
- Encrypt raw location data (application-level envelope encryption, KMS-managed keys).
- Restrict access by role; no public role can read it.
- Use **keyed HMAC** identifiers, with a key per election. Deleting the key after retention makes any surviving hashes unlinkable.
- Delete automatically after the retention period (scheduled purge below).
- Keep only the derived result (`distance_to_pu_meters`, `location_status`) where there is a lawful purpose.
- Never display raw coordinates or device identifiers publicly.

### 14.6 Where Each Decision Is Implemented

| Decision | Schema | API / services | Operations |
| :--- | :--- | :--- | :--- |
| Mandatory registration | `result_submissions.user_id NOT NULL`; no guest path | Confirm endpoints require JWT; public `GET /results*` stay anonymous | OTP provider and abuse limits |
| S3 Object Lock | `result_documents.evidence_retain_until`, `public_access_state` | Promote staging file to `evidence` at confirm | Bucket policy, replication, access reviews |
| 7-year retention and legal hold | `legal_holds`, `evidence_retain_until` | `GET/POST /api/v1/admin/legal-holds`, `POST /api/v1/admin/legal-holds/{id}/release` (AUDITOR/ADMIN) | Hold register, release approvals |
| Drafts 30 days | `last_activity_at`, `draft_payload`, `draft_uploads` | Document upload writes to staging only | Scheduled `purge_stale_drafts()`, staging lifecycle |
| 90-day GPS and device hash | Encrypted `private_security.submission_location` with `purged_at` | Location consent captured in submission payload | Scheduled `purge_expired_private_location()`, key deletion |
| Map | none | MapLibre client; tile host behind CDN | Tile provider review |
| Hybrid AI | `extracted_results.ocr_engine_version` | `AI_PROVIDER_POLICY` routing | Vendor terms, DPIA |

Retention periods and external service arrangements must go through Nigerian legal and data-protection review **before the nationwide pilot**.

### 14.7 Migration `0003_retention_and_holds.sql`

```sql
-- Drafts: editable and expirable. Confirmed data stays frozen (see guard trigger below).
ALTER TABLE result_submissions
  ADD COLUMN last_activity_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN draft_payload JSONB;       -- unconfirmed form values live here, not in party_vote_records

-- party_vote_records and result_documents rows are written only at confirm.
-- Until then, uploads are tracked against the staging bucket:
CREATE TABLE draft_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES result_submissions(id) ON DELETE CASCADE,
  staging_key TEXT UNIQUE NOT NULL,
  sha256_hash CHAR(64) NOT NULL,
  mime_type VARCHAR(60) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  client_quality_warnings JSONB DEFAULT '[]'::jsonb,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE notifications
  DROP CONSTRAINT notifications_related_submission_id_fkey,
  ADD CONSTRAINT notifications_related_submission_id_fkey
    FOREIGN KEY (related_submission_id) REFERENCES result_submissions(id) ON DELETE SET NULL;

-- Allow deleting DRAFT submissions only; confirmed submissions stay undeletable (Rule 11).
CREATE OR REPLACE FUNCTION guard_result_submissions() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'DRAFT' THEN
      RAISE EXCEPTION 'Confirmed submissions cannot be deleted, including conflicting ones';
    END IF;
    RETURN OLD;
  END IF;
  IF OLD.status <> 'DRAFT' AND (
       NEW.user_id IS DISTINCT FROM OLD.user_id
    OR NEW.election_id IS DISTINCT FROM OLD.election_id
    OR NEW.polling_unit_id IS DISTINCT FROM OLD.polling_unit_id
    OR NEW.evidence_reference_no IS DISTINCT FROM OLD.evidence_reference_no
    OR NEW.server_received_at IS DISTINCT FROM OLD.server_received_at
    OR NEW.manual_accredited_voters IS DISTINCT FROM OLD.manual_accredited_voters
    OR NEW.manual_valid_votes IS DISTINCT FROM OLD.manual_valid_votes
    OR NEW.manual_rejected_votes IS DISTINCT FROM OLD.manual_rejected_votes
    OR NEW.manual_total_votes_cast IS DISTINCT FROM OLD.manual_total_votes_cast
    OR NEW.manual_extra_fields IS DISTINCT FROM OLD.manual_extra_fields) THEN
    RAISE EXCEPTION 'Confirmed submission is frozen; create a submission_revisions record instead';
  END IF;
  RETURN NEW;
END $$;

-- Evidence retention and public-access control (independent of each other)
ALTER TABLE result_documents
  ADD COLUMN evidence_retain_until DATE NOT NULL DEFAULT ((current_date + INTERVAL '7 years')::date),
  ADD COLUMN public_access_state TEXT NOT NULL DEFAULT 'PUBLIC'
    CHECK (public_access_state IN ('PUBLIC','RESTRICTED','TAKEN_DOWN'));

-- Legal holds. SCOPE is limited to what the purge logic can match; ward/LGA/state holds
-- are expanded to POLLING_UNIT holds by the API when created.
CREATE TYPE legal_hold_scope AS ENUM ('SUBMISSION','POLLING_UNIT','ELECTION');
CREATE TABLE legal_holds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope legal_hold_scope NOT NULL,
  scope_id UUID NOT NULL,
  election_id UUID REFERENCES elections(id),        -- optional narrowing for POLLING_UNIT
  reason TEXT NOT NULL,
  authority_reference TEXT,                         -- court order / investigation ref
  placed_by UUID NOT NULL REFERENCES users(id),
  placed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  released_by UUID REFERENCES users(id),
  released_at TIMESTAMPTZ,
  release_reason TEXT
);
CREATE INDEX idx_active_holds ON legal_holds(scope, scope_id) WHERE released_at IS NULL;
ALTER TABLE legal_holds ENABLE ROW LEVEL SECURITY;  -- AUDITOR/ADMIN policies only

-- Holds are never deleted or rewritten; only the release fields may be set, once.
CREATE OR REPLACE FUNCTION guard_legal_holds() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Legal holds cannot be deleted'; END IF;
  IF OLD.released_at IS NOT NULL
     OR NEW.scope IS DISTINCT FROM OLD.scope OR NEW.scope_id IS DISTINCT FROM OLD.scope_id
     OR NEW.reason IS DISTINCT FROM OLD.reason OR NEW.placed_by IS DISTINCT FROM OLD.placed_by
     OR NEW.placed_at IS DISTINCT FROM OLD.placed_at THEN
    RAISE EXCEPTION 'Legal holds are append-only; only a one-time release is allowed';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_legal_holds_guard
  BEFORE UPDATE OR DELETE ON legal_holds FOR EACH ROW EXECUTE FUNCTION guard_legal_holds();

-- 90-day purge of raw GPS and device identifiers, skipping anything under an active hold.
CREATE OR REPLACE FUNCTION purge_expired_private_location() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE n integer;
BEGIN
  UPDATE private_security.submission_location l
     SET gps_encrypted = NULL, accuracy_meters = NULL,
         device_fingerprint_hash = NULL, ip_asn_hash = NULL,
         purged_at = now(), purge_reason = 'RETENTION_EXPIRED'
    FROM result_submissions s
    JOIN elections e ON e.id = s.election_id
   WHERE l.submission_id = s.id
     AND l.purged_at IS NULL
     AND e.election_date + 90 < current_date
     AND NOT EXISTS (
       SELECT 1 FROM legal_holds h
        WHERE h.released_at IS NULL AND (
              (h.scope = 'SUBMISSION'   AND h.scope_id = s.id)
           OR (h.scope = 'POLLING_UNIT' AND h.scope_id = s.polling_unit_id
               AND (h.election_id IS NULL OR h.election_id = s.election_id))
           OR (h.scope = 'ELECTION'     AND h.scope_id = s.election_id)));
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO audit_events(actor_type, entity_table, entity_id, action, new_state)
  VALUES ('SYSTEM', 'private_security.submission_location', gen_random_uuid(),
          'RETENTION_PURGE', jsonb_build_object('rows_purged', n));
  RETURN n;
END $$;

-- 30-day purge of stale drafts (their staging files also expire by S3 lifecycle rule).
CREATE OR REPLACE FUNCTION purge_stale_drafts() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE n integer;
BEGIN
  DELETE FROM result_submissions
   WHERE status = 'DRAFT' AND last_activity_at < now() - INTERVAL '30 days';
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO audit_events(actor_type, entity_table, entity_id, action, new_state)
  VALUES ('SYSTEM', 'result_submissions', gen_random_uuid(),
          'DRAFT_PURGE', jsonb_build_object('rows_purged', n));
  RETURN n;
END $$;

-- Schedules (pg_cron on Supabase)
SELECT cron.schedule('purge-private-location', '15 2 * * *', 'SELECT purge_expired_private_location()');
SELECT cron.schedule('purge-stale-drafts',     '30 2 * * *', 'SELECT purge_stale_drafts()');
```

**Additional acceptance tests:** a draft older than 30 days is deleted and a confirmed submission is not; GPS and device hashes are nulled 91 days after the election but not for a held submission, polling unit or election; releasing a hold allows the next purge to proceed; a legal hold cannot be deleted or edited; anonymous requests cannot confirm a submission but can read public results; no public API response or view contains GPS, device hash or user identifiers.

---

## 15. External Electoral Data Integration: Dataminal API & Provenance Policy

VoteTrace Nigeria integrates **Dataminal** (`https://dataminal.com/nigeria/elections/candidates`) as a **structured secondary & cross-verification data source** alongside primary official INEC publications across Phase 1 (Electoral Database) and Phase 6 (Official Result Reconciliation).

### 15.1 Covered Dataminal Datasets & Schema Mapping

| Dataminal Dataset | Fields Provided | Mapping to VoteTrace Tables | Gaps Requiring Primary INEC Source |
| :--- | :--- | :--- | :--- |
| **Nigeria Election Candidates & Parties** | Candidate name, political party & acronym aliases, office, constituency, gender, published age, election cycle (`2023`, `2027` when published) | `political_parties`, `candidates`, `candidacies` (versioned) | Dataminal deliberately excludes **educational qualifications** and **disability status**. VoteTrace must still ingest official INEC candidate lists (`Form EC9` / final lists) directly for published educational qualifications and authoritative `source_document_url` provenance. |
| **Elections & Calendar** | Official election schedules, offices, and cycle metadata | `elections` | Cross-checked against official INEC timetable notices. |
| **Polling Units & Electoral Geography** | Delimitation metadata, state/LGA/ward/PU mappings | `states`, `local_governments`, `wards`, `polling_units` | Primary INEC National Register of Polling Units + GRID3 coordinates remain authoritative. |
| **Election Results, Turnout & Result Sheet Reporting** | Historical & published election turnout, PVC/voter register stats, and result sheet reporting indicators | `official_inec_results`, `collation_records`, Phase 7 analytics | Official INEC IReV uploads and certified collation forms (`EC8A`-`EC8E`) remain primary evidentiary benchmarks. |

### 15.2 Mandatory Terms of Service & Licensing Guardrails
Per Dataminal's Terms of Service (`https://dataminal.com/terms`):
1. **Official JSON API Only (Zero HTML Scraping):** VoteTrace must **never** scrape `dataminal.com` HTML pages or bypass rate limits. All programmatic access runs exclusively through the documented HTTPS JSON API using an authorized `DATAMINAL_API_KEY` within allocated query/pagination limits.
2. **Written Redistribution Agreement Gate:** Dataminal's Terms forbid bulk copying, republishing, or redistributing a substantial part of a Dataminal dataset as a public dataset, feed, or competing service without written agreement. Therefore:
   - **Before written licensing/partnership agreement:** Use Dataminal strictly for **internal QA cross-verification, party-acronym reconciliation, and primary INEC source-document discovery** (ingesting primary INEC PDFs/registers directly as VoteTrace's public record).
   - **After written licensing/partnership agreement:** Enable scheduled API sync into VoteTrace's public electoral database with explicit source attribution distinguishing primary INEC figures from any Dataminal-calculated metrics.
3. **Cross-Cycle Candidate Identity Linking Rule:** Because INEC publishes no persistent person ID across election cycles, VoteTrace adopts a strict evidence-based entity-linking rule: two candidacy entries across election years are linked to the same `candidates.id` **only** when normalized name tokens match exactly, gender matches, published ages agree with the elapsed years between lists, and state matches. Otherwise, each entry remains an independent candidate record.

### 15.3 Ingestion Implementation (`apps/backend-ai/app/ingestion/dataminal_client.py`)
- **Configuration:** `DATAMINAL_API_KEY`, `DATAMINAL_API_BASE_URL`, and `DATAMINAL_PUBLIC_SYNC_ENABLED` (defaults to `false` until written redistribution agreement is recorded).
- **Pipeline Role:** Paginated HTTPS JSON client feeding an internal staging/reconciliation report (`apps/backend-ai/app/ingestion/dataminal_client.py`) that cross-checks VoteTrace's `political_parties`, `candidates`, and `candidacies` tables against Dataminal's records, flags missing substitutions or acronym mismatches for data-team review, and never overwrites primary INEC records without creating a versioned `candidacies` row and `audit_events` entry.

