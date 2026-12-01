-- =========================================================================
-- VoteTrace Nigeria — Migration 0002: Immutability, Audit Chain, RLS & Privacy
-- =========================================================================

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

CREATE SCHEMA IF NOT EXISTS private_security;
REVOKE ALL ON SCHEMA private_security FROM anon, authenticated;

CREATE TABLE private_security.submission_location (
  submission_id UUID PRIMARY KEY REFERENCES result_submissions(id) ON DELETE RESTRICT,
  gps_encrypted BYTEA,
  encryption_key_id TEXT,
  accuracy_meters NUMERIC(8,1),
  device_fingerprint_hash CHAR(64),
  ip_asn_hash CHAR(64),
  captured_at TIMESTAMPTZ,
  consent_text_version TEXT,
  consent_at TIMESTAMPTZ,
  purged_at TIMESTAMPTZ,
  purge_reason TEXT
);

-- =========================================================
-- CONSTRAINTS REPLACING FREE-TEXT STATUS COLUMNS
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

-- Prevent a reviewer from reviewing their own submission
CREATE OR REPLACE FUNCTION guard_no_self_review() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE submitter UUID;
BEGIN
  IF NEW.submission_id IS NOT NULL AND NEW.reviewer_user_id IS NOT NULL THEN
    SELECT user_id INTO submitter FROM result_submissions WHERE id = NEW.submission_id;
    IF submitter = NEW.reviewer_user_id THEN
      RAISE EXCEPTION 'Independent reviewers cannot review their own submission';
    END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER trg_no_self_review_assignment
  BEFORE INSERT OR UPDATE ON reviewer_assignments FOR EACH ROW EXECUTE FUNCTION guard_no_self_review();
CREATE TRIGGER trg_no_self_review_verification
  BEFORE INSERT OR UPDATE ON verification_records FOR EACH ROW EXECUTE FUNCTION guard_no_self_review();

-- =========================================================
-- IMMUTABILITY TRIGGERS (Rules 8, 11, 12, 13)
-- =========================================================
CREATE OR REPLACE FUNCTION forbid_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Immutable record: % on % is not permitted', TG_OP, TG_TABLE_NAME;
END $$;

CREATE TRIGGER trg_audit_events_immutable
  BEFORE UPDATE OR DELETE ON audit_events FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER trg_audit_events_no_truncate
  BEFORE TRUNCATE ON audit_events FOR EACH STATEMENT EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER trg_revisions_immutable
  BEFORE UPDATE OR DELETE ON submission_revisions FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER trg_party_votes_immutable
  BEFORE UPDATE OR DELETE ON party_vote_records FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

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
-- DERIVED VIEWS & ROW-LEVEL SECURITY
-- =========================================================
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

ALTER TABLE users                ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_polling_units   ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications        ENABLE ROW LEVEL SECURITY;
ALTER TABLE result_submissions   ENABLE ROW LEVEL SECURITY;
ALTER TABLE result_documents     ENABLE ROW LEVEL SECURITY;
ALTER TABLE extracted_results    ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events         ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviewer_assignments ENABLE ROW LEVEL SECURITY;

-- Public Electoral Reference Tables: Open SELECT to anon & authenticated
ALTER TABLE states               ENABLE ROW LEVEL SECURITY;
ALTER TABLE local_governments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE constituencies       ENABLE ROW LEVEL SECURITY;
ALTER TABLE wards                ENABLE ROW LEVEL SECURITY;
ALTER TABLE polling_units        ENABLE ROW LEVEL SECURITY;
ALTER TABLE political_parties    ENABLE ROW LEVEL SECURITY;
ALTER TABLE elections            ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates           ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidacies          ENABLE ROW LEVEL SECURITY;

CREATE POLICY public_read_states      ON states            FOR SELECT USING (true);
CREATE POLICY public_read_lgas        ON local_governments FOR SELECT USING (true);
CREATE POLICY public_read_const       ON constituencies    FOR SELECT USING (true);
CREATE POLICY public_read_wards       ON wards             FOR SELECT USING (true);
CREATE POLICY public_read_pus         ON polling_units     FOR SELECT USING (true);
CREATE POLICY public_read_parties     ON political_parties FOR SELECT USING (true);
CREATE POLICY public_read_elections   ON elections         FOR SELECT USING (true);
CREATE POLICY public_read_candidates  ON candidates        FOR SELECT USING (true);
CREATE POLICY public_read_candidacies ON candidacies       FOR SELECT USING (true);

CREATE POLICY own_user    ON users              FOR SELECT USING (id = auth.uid());
CREATE POLICY own_profile ON user_profiles      FOR ALL    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_saved   ON user_polling_units FOR ALL    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_notif   ON notifications      FOR SELECT USING (user_id = auth.uid());

CREATE POLICY own_submissions ON result_submissions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY own_documents   ON result_documents   FOR SELECT USING (
  submission_id IN (SELECT id FROM result_submissions WHERE user_id = auth.uid()));

CREATE VIEW public_submissions AS
SELECT id, evidence_reference_no, election_id, polling_unit_id, method, status,
       manual_accredited_voters, manual_valid_votes, manual_rejected_votes,
       manual_total_votes_cast, location_status, manual_vs_ai_status,
       server_received_at, public_share_slug
FROM result_submissions WHERE status <> 'DRAFT';
GRANT SELECT ON public_submissions, v_polling_unit_verification TO anon, authenticated;

CREATE POLICY reviewer_read_submissions ON result_submissions FOR SELECT USING (
  (auth.jwt() -> 'app_metadata' ->> 'role') IN ('INDEPENDENT_REVIEWER','AUDITOR','ADMIN'));
CREATE POLICY reviewer_read_documents ON result_documents FOR SELECT USING (
  (auth.jwt() -> 'app_metadata' ->> 'role') IN ('INDEPENDENT_REVIEWER','AUDITOR','ADMIN'));
CREATE POLICY reviewer_read_extractions ON extracted_results FOR SELECT USING (
  (auth.jwt() -> 'app_metadata' ->> 'role') IN ('INDEPENDENT_REVIEWER','AUDITOR','ADMIN'));
CREATE POLICY reviewer_read_assignments ON reviewer_assignments FOR SELECT USING (
  reviewer_user_id = auth.uid() OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('AUDITOR','ADMIN'));
CREATE POLICY auditor_audit_read ON audit_events FOR SELECT USING (
  (auth.jwt() -> 'app_metadata' ->> 'role') IN ('AUDITOR','ADMIN'));
