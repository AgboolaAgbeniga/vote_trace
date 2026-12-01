-- =========================================================================
-- VoteTrace Nigeria — Migration 0003: Retention, Drafts & Legal Holds
-- =========================================================================

ALTER TABLE result_submissions
  ADD COLUMN last_activity_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN draft_payload JSONB;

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

CREATE TRIGGER trg_result_submissions_guard
  BEFORE UPDATE OR DELETE ON result_submissions FOR EACH ROW EXECUTE FUNCTION guard_result_submissions();

ALTER TABLE result_documents
  ADD COLUMN evidence_retain_until DATE NOT NULL DEFAULT ((current_date + INTERVAL '7 years')::date),
  ADD COLUMN public_access_state TEXT NOT NULL DEFAULT 'PUBLIC'
    CHECK (public_access_state IN ('PUBLIC','RESTRICTED','TAKEN_DOWN'));

CREATE TYPE legal_hold_scope AS ENUM ('SUBMISSION','POLLING_UNIT','ELECTION');
CREATE TABLE legal_holds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope legal_hold_scope NOT NULL,
  scope_id UUID NOT NULL,
  election_id UUID REFERENCES elections(id),
  reason TEXT NOT NULL,
  authority_reference TEXT,
  placed_by UUID NOT NULL REFERENCES users(id),
  placed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  released_by UUID REFERENCES users(id),
  released_at TIMESTAMPTZ,
  release_reason TEXT
);
CREATE INDEX idx_active_holds ON legal_holds(scope, scope_id) WHERE released_at IS NULL;
ALTER TABLE legal_holds ENABLE ROW LEVEL SECURITY;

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
