-- =========================================================================
-- VoteTrace Nigeria - Migration 0006: Phase 6 Official INEC Ingestion,
-- Multi-Tier Reconciliation, Immutability Guards & Public Read RLS
-- =========================================================================

-- 1. ADD VERSIONING & PUBLICATION METADATA TO COLLATION_RECORDS
ALTER TABLE public.collation_records
  ADD COLUMN IF NOT EXISTS document_version INT NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- 2. NON-NEGATIVE VOTE COUNTS, SCOPE INTEGRITY & VOCABULARY CHECK CONSTRAINTS
ALTER TABLE public.official_inec_results
  DROP CONSTRAINT IF EXISTS chk_official_inec_non_negative;
ALTER TABLE public.official_inec_results
  ADD CONSTRAINT chk_official_inec_non_negative
  CHECK (
    (accredited_voters IS NULL OR accredited_voters >= 0)
    AND (total_valid_votes IS NULL OR total_valid_votes >= 0)
    AND (rejected_votes IS NULL OR rejected_votes >= 0)
    AND (total_votes_cast IS NULL OR total_votes_cast >= 0)
    AND document_version >= 1
  );

ALTER TABLE public.collation_records
  DROP CONSTRAINT IF EXISTS chk_collation_non_negative;
ALTER TABLE public.collation_records
  ADD CONSTRAINT chk_collation_non_negative
  CHECK (
    (accredited_voters IS NULL OR accredited_voters >= 0)
    AND (total_valid_votes IS NULL OR total_valid_votes >= 0)
    AND (rejected_votes IS NULL OR rejected_votes >= 0)
    AND (total_votes_cast IS NULL OR total_votes_cast >= 0)
    AND document_version >= 1
  );

ALTER TABLE public.collation_records
  DROP CONSTRAINT IF EXISTS chk_collation_level;
ALTER TABLE public.collation_records
  ADD CONSTRAINT chk_collation_level
  CHECK (collation_level IN ('WARD', 'LGA', 'STATE', 'NATIONAL'));

ALTER TABLE public.collation_records
  DROP CONSTRAINT IF EXISTS chk_collation_scope_not_null;
ALTER TABLE public.collation_records
  ADD CONSTRAINT chk_collation_scope_not_null
  CHECK (
    (collation_level = 'WARD' AND ward_id IS NOT NULL AND local_government_id IS NOT NULL AND state_id IS NOT NULL)
    OR (collation_level = 'LGA' AND local_government_id IS NOT NULL AND state_id IS NOT NULL)
    OR (collation_level = 'STATE' AND state_id IS NOT NULL)
    OR (collation_level = 'NATIONAL' AND state_id IS NULL AND local_government_id IS NULL AND ward_id IS NULL)
  );

ALTER TABLE public.discrepancy_reports
  DROP CONSTRAINT IF EXISTS chk_discrepancy_comparison_level;
ALTER TABLE public.discrepancy_reports
  ADD CONSTRAINT chk_discrepancy_comparison_level
  CHECK (comparison_level IN ('POLLING_UNIT', 'WARD', 'LGA', 'STATE', 'NATIONAL'));

ALTER TABLE public.discrepancy_reports
  DROP CONSTRAINT IF EXISTS chk_discrepancy_category;
ALTER TABLE public.discrepancy_reports
  ADD CONSTRAINT chk_discrepancy_category
  CHECK (
    discrepancy_category IN (
      'PARTY_SCORE_DELTA',
      'SUMMARY_TOTAL_DELTA',
      'COLLATION_ARITHMETIC_MISMATCH',
      'OFFICIAL_OVER_VOTING',
      'MISSING_POLLING_UNIT_IN_COLLATION'
    )
  );

-- 3. PUBLIC READ-ONLY ROW-LEVEL SECURITY (WRITES REQUIRE SERVICE ROLE AFTER RBAC)
ALTER TABLE public.official_inec_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collation_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discrepancy_reports ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'official_inec_results'
      AND policyname = 'public_read_official_inec_results'
  ) THEN
    CREATE POLICY public_read_official_inec_results
      ON public.official_inec_results FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'collation_records'
      AND policyname = 'public_read_collation_records'
  ) THEN
    CREATE POLICY public_read_collation_records
      ON public.collation_records FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'discrepancy_reports'
      AND policyname = 'public_read_discrepancy_reports'
  ) THEN
    CREATE POLICY public_read_discrepancy_reports
      ON public.discrepancy_reports FOR SELECT USING (true);
  END IF;
END $$;

GRANT SELECT ON public.official_inec_results, public.collation_records, public.discrepancy_reports
  TO anon, authenticated;

-- 4. IMMUTABILITY & APPEND-ONLY INVESTIGATION HISTORY TRIGGERS
DROP TRIGGER IF EXISTS trg_official_inec_immutable ON public.official_inec_results;
CREATE TRIGGER trg_official_inec_immutable
  BEFORE UPDATE OR DELETE ON public.official_inec_results
  FOR EACH ROW EXECUTE FUNCTION public.forbid_mutation();

DROP TRIGGER IF EXISTS trg_collation_records_immutable ON public.collation_records;
CREATE TRIGGER trg_collation_records_immutable
  BEFORE UPDATE OR DELETE ON public.collation_records
  FOR EACH ROW EXECUTE FUNCTION public.forbid_mutation();

CREATE OR REPLACE FUNCTION public.guard_discrepancy_reports() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  old_len INT;
  new_len INT;
  i INT;
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Discrepancy reports are immutable and cannot be deleted';
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.discrepancy_code IS DISTINCT FROM OLD.discrepancy_code
     OR NEW.election_id IS DISTINCT FROM OLD.election_id
     OR NEW.comparison_level IS DISTINCT FROM OLD.comparison_level
     OR NEW.polling_unit_id IS DISTINCT FROM OLD.polling_unit_id
     OR NEW.ward_id IS DISTINCT FROM OLD.ward_id
     OR NEW.local_government_id IS DISTINCT FROM OLD.local_government_id
     OR NEW.state_id IS DISTINCT FROM OLD.state_id
     OR NEW.official_inec_result_id IS DISTINCT FROM OLD.official_inec_result_id
     OR NEW.collation_record_id IS DISTINCT FROM OLD.collation_record_id
     OR NEW.discrepancy_category IS DISTINCT FROM OLD.discrepancy_category
     OR NEW.citizen_reported_figures IS DISTINCT FROM OLD.citizen_reported_figures
     OR NEW.official_published_figures IS DISTINCT FROM OLD.official_published_figures
     OR NEW.party_differences IS DISTINCT FROM OLD.party_differences
     OR NEW.supporting_document_ids IS DISTINCT FROM OLD.supporting_document_ids
     OR NEW.ai_explanation IS DISTINCT FROM OLD.ai_explanation
     OR NEW.detected_at IS DISTINCT FROM OLD.detected_at THEN
    RAISE EXCEPTION 'Discrepancy snapshot fields are immutable; only human_review_status and append-only investigation_history may change';
  END IF;

  IF jsonb_typeof(NEW.investigation_history) <> 'array' THEN
    RAISE EXCEPTION 'investigation_history must be a JSON array';
  END IF;

  old_len := jsonb_array_length(OLD.investigation_history);
  new_len := jsonb_array_length(NEW.investigation_history);
  IF new_len < old_len THEN
    RAISE EXCEPTION 'investigation_history is append-only; existing entries cannot be removed';
  END IF;

  FOR i IN 0..(old_len - 1) LOOP
    IF (NEW.investigation_history -> i) IS DISTINCT FROM (OLD.investigation_history -> i) THEN
      RAISE EXCEPTION 'investigation_history is append-only; existing entry at index % cannot be modified', i;
    END IF;
  END LOOP;

  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_discrepancy_reports_guard ON public.discrepancy_reports;
CREATE TRIGGER trg_discrepancy_reports_guard
  BEFORE UPDATE OR DELETE ON public.discrepancy_reports
  FOR EACH ROW EXECUTE FUNCTION public.guard_discrepancy_reports();

-- 5. IDEMPOTENCY (NULL-SAFE PARTIAL UNIQUE) & QUERY PERFORMANCE INDEXES
CREATE UNIQUE INDEX IF NOT EXISTS idx_official_inec_unique_ver
  ON public.official_inec_results(election_id, polling_unit_id, document_version);

CREATE UNIQUE INDEX IF NOT EXISTS idx_collation_unique_ward_ver
  ON public.collation_records(election_id, ward_id, document_version)
  WHERE collation_level = 'WARD';

CREATE UNIQUE INDEX IF NOT EXISTS idx_collation_unique_lga_ver
  ON public.collation_records(election_id, local_government_id, document_version)
  WHERE collation_level = 'LGA';

CREATE UNIQUE INDEX IF NOT EXISTS idx_collation_unique_state_ver
  ON public.collation_records(election_id, state_id, document_version)
  WHERE collation_level = 'STATE';

CREATE UNIQUE INDEX IF NOT EXISTS idx_collation_unique_national_ver
  ON public.collation_records(election_id, document_version)
  WHERE collation_level = 'NATIONAL';

CREATE UNIQUE INDEX IF NOT EXISTS idx_pvr_official_party_unique
  ON public.party_vote_records(official_result_id, political_party_id)
  WHERE official_result_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_pvr_collation_party_unique
  ON public.party_vote_records(collation_record_id, political_party_id)
  WHERE collation_record_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_disc_unique_pu
  ON public.discrepancy_reports(election_id, polling_unit_id, official_inec_result_id)
  WHERE comparison_level = 'POLLING_UNIT' AND official_inec_result_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_disc_unique_collation
  ON public.discrepancy_reports(election_id, comparison_level, collation_record_id)
  WHERE collation_record_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_discrepancies_election_level
  ON public.discrepancy_reports(election_id, comparison_level, human_review_status);

CREATE INDEX IF NOT EXISTS idx_discrepancies_state_status
  ON public.discrepancy_reports(state_id, human_review_status, detected_at DESC)
  WHERE state_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_discrepancies_pu
  ON public.discrepancy_reports(polling_unit_id)
  WHERE polling_unit_id IS NOT NULL;
