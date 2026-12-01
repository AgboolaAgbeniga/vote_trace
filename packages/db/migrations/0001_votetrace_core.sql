-- =========================================================================
-- VoteTrace Nigeria — Migration 0001: Core 22-Table Relational Schema
-- Ready for Supabase PostgreSQL 16+ (PostGIS, pg_trgm, pgcrypto)
-- =========================================================================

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
-- 1-2. USERS & PROFILES
-- =========================================================
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  auth_provider VARCHAR(32) NOT NULL DEFAULT 'EMAIL',
  email_verified_at TIMESTAMPTZ,
  phone_verified_at TIMESTAMPTZ,
  role user_role NOT NULL DEFAULT 'CITIZEN',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name VARCHAR(120) NOT NULL,
  reporter_verification_status VARCHAR(40) NOT NULL DEFAULT 'STANDARD',
  preferred_language VARCHAR(16) DEFAULT 'en',
  submission_count INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Automatically provision public.users & public.user_profiles on Google OAuth / Email / Phone sign-up
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_provider VARCHAR(32);
  v_display  VARCHAR(120);
BEGIN
  v_provider := upper(coalesce(NEW.raw_app_meta_data ->> 'provider', 'EMAIL'));
  v_display  := coalesce(
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name',
    split_part(coalesce(NEW.email, 'Citizen Reporter'), '@', 1)
  );

  INSERT INTO public.users (id, email, phone, auth_provider, email_verified_at, phone_verified_at)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.phone,
    v_provider,
    NEW.email_confirmed_at,
    NEW.phone_confirmed_at
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_profiles (user_id, display_name)
  VALUES (NEW.id, left(v_display, 120))
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- =========================================================
-- 4-7. ELECTORAL GEOGRAPHY HIERARCHY (PHASE 1)
-- =========================================================
CREATE TABLE states (
  id SMALLINT PRIMARY KEY,
  inec_code CHAR(2) UNIQUE NOT NULL,
  name VARCHAR(80) UNIQUE NOT NULL,
  capital VARCHAR(80) NOT NULL,
  geopolitical_zone VARCHAR(30) NOT NULL,
  official_lga_count SMALLINT NOT NULL CHECK (official_lga_count > 0),
  official_ward_count INT NOT NULL CHECK (official_ward_count > 0),
  official_pu_count INT NOT NULL CHECK (official_pu_count > 0),
  boundary GEOGRAPHY(MULTIPOLYGON, 4326),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE local_governments (
  id SERIAL PRIMARY KEY,
  state_id SMALLINT NOT NULL REFERENCES states(id),
  inec_code VARCHAR(8) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  official_ward_count SMALLINT,
  official_pu_count INT,
  boundary GEOGRAPHY(MULTIPOLYGON, 4326),
  UNIQUE (state_id, name)
);

CREATE TABLE constituencies (
  id SERIAL PRIMARY KEY,
  state_id SMALLINT NOT NULL REFERENCES states(id),
  category election_category NOT NULL,
  inec_code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL
);

CREATE TABLE wards (
  id SERIAL PRIMARY KEY,
  local_government_id INT NOT NULL REFERENCES local_governments(id),
  senatorial_constituency_id INT REFERENCES constituencies(id),
  federal_constituency_id INT REFERENCES constituencies(id),
  state_constituency_id INT REFERENCES constituencies(id),
  inec_code VARCHAR(12) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  registration_area_metadata JSONB DEFAULT '{}'::jsonb,
  boundary GEOGRAPHY(MULTIPOLYGON, 4326)
);

CREATE TABLE polling_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_id SMALLINT NOT NULL REFERENCES states(id),
  local_government_id INT NOT NULL REFERENCES local_governments(id),
  ward_id INT NOT NULL REFERENCES wards(id),
  pu_code VARCHAR(25) UNIQUE NOT NULL,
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

-- 3. SAVED POLLING-UNIT PREFERENCES (Decoupled from Submissions)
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
  acronym VARCHAR(16) UNIQUE NOT NULL,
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
  election_year SMALLINT NOT NULL,
  category election_category NOT NULL,
  title TEXT NOT NULL,
  state_id SMALLINT REFERENCES states(id),
  constituency_id INT REFERENCES constituencies(id),
  election_date DATE NOT NULL,
  official_form_code VARCHAR(20) NOT NULL DEFAULT 'EC8A',
  form_template_schema JSONB NOT NULL,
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

CREATE TABLE candidacies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID NOT NULL REFERENCES elections(id),
  political_party_id INT NOT NULL REFERENCES political_parties(id),
  candidate_id UUID NOT NULL REFERENCES candidates(id),
  deputy_or_running_mate_id UUID REFERENCES candidates(id),
  position_title VARCHAR(100) NOT NULL,
  version_number INT NOT NULL DEFAULT 1,
  is_current BOOLEAN NOT NULL DEFAULT true,
  candidacy_status VARCHAR(40) NOT NULL DEFAULT 'PUBLISHED',
  source_document_url TEXT NOT NULL,
  publication_date DATE NOT NULL,
  superseded_by_id UUID REFERENCES candidacies(id),
  change_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_active_candidacies ON candidacies(election_id, political_party_id) WHERE is_current = true;

-- =========================================================
-- 12-15. RESULT REPORTING, EVIDENCE DOCUMENTS & EXTRACTIONS
-- =========================================================
CREATE TABLE result_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evidence_reference_no VARCHAR(32) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id),
  election_id UUID NOT NULL REFERENCES elections(id),
  polling_unit_id UUID NOT NULL REFERENCES polling_units(id),
  used_saved_polling_unit BOOLEAN NOT NULL DEFAULT false,
  method submission_method NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
  manual_accredited_voters INT CHECK (manual_accredited_voters >= 0),
  manual_valid_votes INT CHECK (manual_valid_votes >= 0),
  manual_rejected_votes INT CHECK (manual_rejected_votes >= 0),
  manual_total_votes_cast INT CHECK (manual_total_votes_cast >= 0),
  manual_extra_fields JSONB DEFAULT '{}'::jsonb,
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
  storage_worm_key TEXT UNIQUE NOT NULL,
  public_preview_url TEXT,
  original_mime_type VARCHAR(60) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  sha256_hash CHAR(64) NOT NULL,
  perceptual_hash CHAR(16),
  client_quality_warnings JSONB DEFAULT '[]'::jsonb,
  malware_scan_status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE extracted_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES result_submissions(id) ON DELETE RESTRICT,
  document_id UUID NOT NULL REFERENCES result_documents(id) ON DELETE RESTRICT,
  detected_form_type VARCHAR(30),
  extracted_pu_code VARCHAR(30),
  extracted_pu_name TEXT,
  accredited_voters INT,
  total_valid_votes INT,
  rejected_votes INT,
  total_votes_cast INT,
  extra_extracted_fields JSONB DEFAULT '{}'::jsonb,
  ocr_engine_version VARCHAR(50) NOT NULL,
  overall_confidence NUMERIC(4,3) NOT NULL,
  field_confidences JSONB NOT NULL DEFAULT '{}'::jsonb,
  comparison_diff JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE party_vote_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID NOT NULL REFERENCES elections(id),
  polling_unit_id UUID REFERENCES polling_units(id),
  submission_id UUID REFERENCES result_submissions(id),
  extracted_result_id UUID REFERENCES extracted_results(id),
  official_result_id UUID,
  collation_record_id UUID,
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
-- 16-19. VERIFICATION, OFFICIAL INEC RESULTS, COLLATION & DISCREPANCIES
-- =========================================================
CREATE TABLE verification_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES result_submissions(id),
  election_id UUID NOT NULL REFERENCES elections(id),
  polling_unit_id UUID NOT NULL REFERENCES polling_units(id),
  verification_actor VARCHAR(20) NOT NULL,
  reviewer_user_id UUID REFERENCES users(id),
  decision VARCHAR(40) NOT NULL,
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
  document_version INT NOT NULL DEFAULT 1,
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
  collation_level VARCHAR(20) NOT NULL,
  official_form_code VARCHAR(20),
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
  discrepancy_code VARCHAR(32) UNIQUE NOT NULL,
  election_id UUID NOT NULL REFERENCES elections(id),
  comparison_level VARCHAR(20) NOT NULL,
  polling_unit_id UUID REFERENCES polling_units(id),
  ward_id INT REFERENCES wards(id),
  local_government_id INT REFERENCES local_governments(id),
  state_id SMALLINT REFERENCES states(id),
  official_inec_result_id UUID REFERENCES official_inec_results(id),
  collation_record_id UUID REFERENCES collation_records(id),
  discrepancy_category VARCHAR(50) NOT NULL,
  citizen_reported_figures JSONB NOT NULL,
  official_published_figures JSONB NOT NULL,
  party_differences JSONB NOT NULL,
  supporting_document_ids UUID[] NOT NULL DEFAULT '{}',
  ai_explanation TEXT NOT NULL,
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
  actor_type VARCHAR(24) NOT NULL,
  entity_table VARCHAR(60) NOT NULL,
  entity_id UUID NOT NULL,
  action VARCHAR(60) NOT NULL,
  previous_state JSONB,
  new_state JSONB,
  prev_event_hash CHAR(64),
  event_hash CHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reviewer_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES result_submissions(id),
  discrepancy_id UUID REFERENCES discrepancy_reports(id),
  reviewer_user_id UUID REFERENCES users(id),
  queue_reason VARCHAR(50) NOT NULL,
  priority SMALLINT NOT NULL DEFAULT 3,
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  notification_type VARCHAR(40) NOT NULL,
  related_submission_id UUID REFERENCES result_submissions(id),
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
