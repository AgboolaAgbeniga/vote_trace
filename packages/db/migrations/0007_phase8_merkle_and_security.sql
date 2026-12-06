-- =========================================================================
-- VoteTrace Nigeria - Migration 0007: Phase 8 Security Hardening,
-- Exact Audit-Chain Verifier, Merkle/RFC 3161 Checkpoints & Legal Hold RLS
-- =========================================================================

-- 1. LOCK DOWN SECURITY DEFINER RETENTION PURGE FUNCTIONS FROM 0003
CREATE OR REPLACE FUNCTION public.purge_expired_private_location() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  UPDATE private_security.submission_location l
     SET gps_encrypted = NULL, accuracy_meters = NULL,
         device_fingerprint_hash = NULL, ip_asn_hash = NULL,
         purged_at = now(), purge_reason = 'RETENTION_EXPIRED'
    FROM public.result_submissions s
    JOIN public.elections e ON e.id = s.election_id
   WHERE l.submission_id = s.id
     AND l.purged_at IS NULL
     AND e.election_date + 90 < current_date
     AND NOT EXISTS (
       SELECT 1 FROM public.legal_holds h
        WHERE h.released_at IS NULL AND (
              (h.scope = 'SUBMISSION'   AND h.scope_id = s.id)
           OR (h.scope = 'POLLING_UNIT' AND h.scope_id = s.polling_unit_id
               AND (h.election_id IS NULL OR h.election_id = s.election_id))
           OR (h.scope = 'ELECTION'     AND h.scope_id = s.election_id)));
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO public.audit_events(actor_type, entity_table, entity_id, action, new_state)
  VALUES ('SYSTEM', 'private_security.submission_location', gen_random_uuid(),
          'RETENTION_PURGE', jsonb_build_object('rows_purged', n));
  RETURN n;
END $$;

CREATE OR REPLACE FUNCTION public.purge_stale_drafts() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  DELETE FROM public.result_submissions
   WHERE status = 'DRAFT' AND last_activity_at < now() - INTERVAL '30 days';
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO public.audit_events(actor_type, entity_table, entity_id, action, new_state)
  VALUES ('SYSTEM', 'result_submissions', gen_random_uuid(),
          'DRAFT_PURGE', jsonb_build_object('rows_purged', n));
  RETURN n;
END $$;

REVOKE ALL ON FUNCTION public.purge_expired_private_location() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.purge_stale_drafts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_expired_private_location() TO service_role;
GRANT EXECUTE ON FUNCTION public.purge_stale_drafts() TO service_role;

-- 2. EXACT POSTGRESQL-NATIVE AUDIT_EVENTS HASH-CHAIN VERIFIER (ZERO PII)
CREATE OR REPLACE FUNCTION public.verify_audit_events_chain(p_limit INT DEFAULT 10000)
RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  rec RECORD;
  expected_prev CHAR(64) := NULL;
  recomputed CHAR(64);
  checked_count INT := 0;
  first_broken_id BIGINT := NULL;
  latest_id BIGINT := NULL;
  latest_hash CHAR(64) := NULL;
BEGIN
  FOR rec IN
    SELECT id, event_uuid, actor_type, entity_table, entity_id, action,
           previous_state, new_state, prev_event_hash, event_hash, created_at
    FROM public.audit_events
    ORDER BY id ASC
    LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 10000), 50000))
  LOOP
    checked_count := checked_count + 1;
    IF rec.prev_event_hash IS DISTINCT FROM expected_prev THEN
      first_broken_id := rec.id;
      EXIT;
    END IF;

    recomputed := encode(extensions.digest(
      coalesce(rec.prev_event_hash, 'GENESIS') || rec.event_uuid::text || rec.actor_type
      || rec.entity_table || rec.entity_id::text || rec.action
      || coalesce(rec.previous_state::text, '') || coalesce(rec.new_state::text, '')
      || rec.created_at::text, 'sha256'), 'hex');

    IF recomputed IS DISTINCT FROM rec.event_hash THEN
      first_broken_id := rec.id;
      EXIT;
    END IF;

    expected_prev := rec.event_hash;
    latest_id := rec.id;
    latest_hash := rec.event_hash;
  END LOOP;

  RETURN jsonb_build_object(
    'is_valid', (first_broken_id IS NULL),
    'verified_rows', checked_count,
    'broken_at_id', first_broken_id,
    'head_id', latest_id,
    'head_event_hash', latest_hash,
    'checked_at', now()
  );
END $$;

GRANT EXECUTE ON FUNCTION public.verify_audit_events_chain(INT) TO anon, authenticated, service_role;

-- 3. APPEND-ONLY MERKLE ROOT & RFC 3161 INTEGRITY CHECKPOINTS
CREATE TABLE IF NOT EXISTS public.integrity_checkpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checkpoint_code VARCHAR(36) UNIQUE NOT NULL,
  from_audit_id BIGINT NOT NULL CHECK (from_audit_id >= 0),
  to_audit_id BIGINT NOT NULL CHECK (to_audit_id >= from_audit_id),
  head_event_hash CHAR(64) NOT NULL,
  document_count INT NOT NULL DEFAULT 0 CHECK (document_count >= 0),
  leaf_count INT NOT NULL CHECK (leaf_count >= 1),
  merkle_root CHAR(64) NOT NULL,
  leaf_hashes JSONB NOT NULL DEFAULT '[]'::jsonb,
  rfc3161_status VARCHAR(32) NOT NULL DEFAULT 'LOCAL_CHECKPOINT_ONLY'
    CHECK (rfc3161_status IN ('LOCAL_CHECKPOINT_ONLY', 'ANCHORED', 'FAILED')),
  rfc3161_tsa_url TEXT,
  rfc3161_tst_base64 TEXT,
  external_anchor_status VARCHAR(32) NOT NULL DEFAULT 'NOT_CONFIGURED'
    CHECK (external_anchor_status IN ('NOT_CONFIGURED', 'SYNCED', 'FAILED')),
  external_anchor_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_integrity_checkpoints_created
  ON public.integrity_checkpoints(created_at DESC);

DROP TRIGGER IF EXISTS trg_integrity_checkpoints_immutable ON public.integrity_checkpoints;
CREATE TRIGGER trg_integrity_checkpoints_immutable
  BEFORE UPDATE OR DELETE ON public.integrity_checkpoints
  FOR EACH ROW EXECUTE FUNCTION public.forbid_mutation();

ALTER TABLE public.integrity_checkpoints ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'integrity_checkpoints'
      AND policyname = 'public_read_integrity_checkpoints'
  ) THEN
    CREATE POLICY public_read_integrity_checkpoints
      ON public.integrity_checkpoints FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'legal_holds'
      AND policyname = 'auditor_read_legal_holds'
  ) THEN
    CREATE POLICY auditor_read_legal_holds
      ON public.legal_holds FOR SELECT USING (
        (auth.jwt() -> 'app_metadata' ->> 'role') IN ('AUDITOR', 'ADMIN')
      );
  END IF;
END $$;

GRANT SELECT ON public.integrity_checkpoints TO anon, authenticated;
