-- =========================================================================
-- VoteTrace Nigeria - Migration 0005: Phase 4 Foundations (No-AI Verification
-- & Official INEC Source Document Provenance)
-- =========================================================================

-- 1. OFFICIAL INEC SOURCE DOCUMENTS PROVENANCE
CREATE TABLE IF NOT EXISTS public.source_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_code VARCHAR(60) UNIQUE NOT NULL,
  title TEXT NOT NULL,
  source_authority VARCHAR(80) NOT NULL DEFAULT 'INEC Nigeria',
  source_url TEXT NOT NULL,
  election_year SMALLINT,
  category election_category,
  state_id SMALLINT REFERENCES public.states(id),
  document_type VARCHAR(40) NOT NULL CHECK (
    document_type IN (
      'PARTY_REGISTER',
      'CANDIDATE_LIST',
      'AMENDED_CANDIDATE_LIST',
      'COURT_ORDER_NOTICE',
      'CONSTITUENCY_REGISTER',
      'REGULATION'
    )
  ),
  version_number INT NOT NULL DEFAULT 1,
  publication_date DATE NOT NULL,
  sha256_hash CHAR(64) UNIQUE NOT NULL,
  storage_worm_key TEXT,
  extraction_status VARCHAR(32) NOT NULL DEFAULT 'PENDING' CHECK (
    extraction_status IN ('PENDING', 'EXTRACTED', 'FLAGGED_FOR_REVIEW', 'VERIFIED')
  ),
  extracted_row_count INT NOT NULL DEFAULT 0,
  flagged_row_count INT NOT NULL DEFAULT 0,
  ingested_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.source_documents ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'source_documents'
      AND policyname = 'public_read_source_documents'
  ) THEN
    CREATE POLICY public_read_source_documents
      ON public.source_documents FOR SELECT USING (true);
  END IF;
END $$;

ALTER TABLE public.candidacies
  ADD COLUMN IF NOT EXISTS source_document_id UUID REFERENCES public.source_documents(id);

ALTER TABLE public.candidates
  ADD COLUMN IF NOT EXISTS gender VARCHAR(24);

CREATE INDEX IF NOT EXISTS idx_candidacies_source_document
  ON public.candidacies(source_document_id);

-- 2. BLIND HUMAN DOUBLE-ENTRY TRANSCRIPTIONS (APPEND-ONLY)
CREATE TABLE IF NOT EXISTS public.document_transcriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.result_documents(id) ON DELETE RESTRICT,
  submission_id UUID NOT NULL REFERENCES public.result_submissions(id) ON DELETE RESTRICT,
  assignment_id UUID REFERENCES public.reviewer_assignments(id),
  transcriber_user_id UUID NOT NULL REFERENCES public.users(id),
  round SMALLINT NOT NULL DEFAULT 1 CHECK (round >= 1),
  legibility VARCHAR(32) NOT NULL CHECK (
    legibility IN ('LEGIBLE', 'PARTIALLY_LEGIBLE', 'ILLEGIBLE', 'NOT_A_RESULT_SHEET')
  ),
  observed_form_code VARCHAR(30),
  observed_pu_code VARCHAR(30),
  accredited_voters INT CHECK (accredited_voters >= 0),
  total_valid_votes INT CHECK (total_valid_votes >= 0),
  rejected_votes INT CHECK (rejected_votes >= 0),
  total_votes_cast INT CHECK (total_votes_cast >= 0),
  party_votes JSONB NOT NULL DEFAULT '[]'::jsonb,
  words_figures_agree BOOLEAN NOT NULL DEFAULT true,
  seconds_spent INT CHECK (seconds_spent >= 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (document_id, transcriber_user_id)
);

CREATE INDEX IF NOT EXISTS idx_doc_transcriptions_document
  ON public.document_transcriptions(document_id);
CREATE INDEX IF NOT EXISTS idx_doc_transcriptions_submission
  ON public.document_transcriptions(submission_id);

ALTER TABLE public.document_transcriptions ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'document_transcriptions'
      AND policyname = 'reviewer_read_transcriptions'
  ) THEN
    CREATE POLICY reviewer_read_transcriptions
      ON public.document_transcriptions FOR SELECT USING (
        transcriber_user_id = auth.uid()
        OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('AUDITOR', 'ADMIN')
      );
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.guard_no_self_transcription() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE submitter UUID;
BEGIN
  SELECT user_id INTO submitter FROM public.result_submissions WHERE id = NEW.submission_id;
  IF submitter = NEW.transcriber_user_id THEN
    RAISE EXCEPTION 'Submitters cannot transcribe their own evidence document';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_no_self_transcription ON public.document_transcriptions;
CREATE TRIGGER trg_no_self_transcription
  BEFORE INSERT OR UPDATE ON public.document_transcriptions
  FOR EACH ROW EXECUTE FUNCTION public.guard_no_self_transcription();

DROP TRIGGER IF EXISTS trg_doc_transcriptions_immutable ON public.document_transcriptions;
CREATE TRIGGER trg_doc_transcriptions_immutable
  BEFORE UPDATE OR DELETE ON public.document_transcriptions
  FOR EACH ROW EXECUTE FUNCTION public.forbid_mutation();

-- 3. ACCEPTED SHEET READINGS (HUMAN DOUBLE-ENTRY OR OPTIONAL FUTURE AI)
ALTER TABLE public.extracted_results
  ADD COLUMN IF NOT EXISTS reading_method VARCHAR(32) NOT NULL DEFAULT 'HUMAN_DOUBLE_ENTRY';

ALTER TABLE public.extracted_results
  DROP CONSTRAINT IF EXISTS chk_extracted_reading_method;
ALTER TABLE public.extracted_results
  ADD CONSTRAINT chk_extracted_reading_method
  CHECK (reading_method IN ('HUMAN_DOUBLE_ENTRY', 'AI_OCR'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_extracted_results_doc_method
  ON public.extracted_results(document_id, reading_method);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pvr_extracted_party_unique
  ON public.party_vote_records(extracted_result_id, political_party_id)
  WHERE extracted_result_id IS NOT NULL;

-- 4. RE-ENCODED DERIVATIVES & PERCEPTUAL HASH INDEX ON RESULT_DOCUMENTS
ALTER TABLE public.result_documents
  ADD COLUMN IF NOT EXISTS derivative_storage_key TEXT,
  ADD COLUMN IF NOT EXISTS derivative_status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  ADD COLUMN IF NOT EXISTS derivative_width INT,
  ADD COLUMN IF NOT EXISTS derivative_height INT;

ALTER TABLE public.result_documents
  DROP CONSTRAINT IF EXISTS chk_derivative_status;
ALTER TABLE public.result_documents
  ADD CONSTRAINT chk_derivative_status
  CHECK (derivative_status IN ('PENDING', 'READY', 'UNSUPPORTED', 'FAILED'));

CREATE INDEX IF NOT EXISTS idx_result_documents_phash
  ON public.result_documents(perceptual_hash)
  WHERE perceptual_hash IS NOT NULL;

-- 5. REVIEWER ASSIGNMENTS TASK TYPES & CLAIM LOCKS
ALTER TABLE public.reviewer_assignments
  ADD COLUMN IF NOT EXISTS task_type VARCHAR(24) NOT NULL DEFAULT 'ADJUDICATE',
  ADD COLUMN IF NOT EXISTS document_id UUID REFERENCES public.result_documents(id),
  ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS claim_expires_at TIMESTAMPTZ;

ALTER TABLE public.reviewer_assignments
  DROP CONSTRAINT IF EXISTS chk_reviewer_task_type;
ALTER TABLE public.reviewer_assignments
  ADD CONSTRAINT chk_reviewer_task_type
  CHECK (task_type IN ('TRANSCRIBE', 'ADJUDICATE'));

CREATE INDEX IF NOT EXISTS idx_reviewer_queue_pending
  ON public.reviewer_assignments(task_type, status, priority, assigned_at)
  WHERE status IN ('PENDING', 'CLAIMED');

-- 6. EXPAND SUBMISSION STATUS & VERIFICATION ACTOR CHECK CONSTRAINTS
ALTER TABLE public.result_submissions
  DROP CONSTRAINT IF EXISTS chk_submission_status;
ALTER TABLE public.result_submissions
  ADD CONSTRAINT chk_submission_status
  CHECK (
    status IN (
      'DRAFT',
      'CONFIRMED_RECEIVED',
      'AWAITING_TRANSCRIPTION',
      'PROCESSING_AI',
      'VERIFIED',
      'FLAGGED_FOR_REVIEW'
    )
  );

ALTER TABLE public.verification_records
  DROP CONSTRAINT IF EXISTS chk_verification_actor;
ALTER TABLE public.verification_records
  ADD CONSTRAINT chk_verification_actor
  CHECK (verification_actor IN ('SYSTEM_CONSENSUS', 'AI_CONSENSUS', 'HUMAN_REVIEWER'));

-- Enforce append-only verification_records
DROP TRIGGER IF EXISTS trg_verification_records_immutable ON public.verification_records;
CREATE TRIGGER trg_verification_records_immutable
  BEFORE UPDATE OR DELETE ON public.verification_records
  FOR EACH ROW EXECUTE FUNCTION public.forbid_mutation();

-- 7. FIX v_polling_unit_verification TO USE ONLY LATEST VERIFICATION RECORD PER SUBMISSION
CREATE OR REPLACE VIEW public.v_polling_unit_verification AS
WITH latest_ver AS (
  SELECT DISTINCT ON (submission_id)
    submission_id,
    decision,
    created_at
  FROM public.verification_records
  WHERE submission_id IS NOT NULL
  ORDER BY submission_id, created_at DESC
)
SELECT s.election_id,
       s.polling_unit_id,
       count(*) AS submission_count,
       CASE
         WHEN bool_or(lv.decision = 'CONFLICTING') THEN 'CONFLICTING_SUBMISSIONS'
         WHEN bool_or(lv.decision = 'CORROBORATED') THEN 'CORROBORATED_EVIDENCE'
         WHEN bool_or(s.status IN ('AWAITING_TRANSCRIPTION', 'PROCESSING_AI', 'FLAGGED_FOR_REVIEW')) THEN 'UNDER_VERIFICATION'
         ELSE 'SUBMISSION_RECEIVED'
       END::pu_verification_state AS state
FROM public.result_submissions s
LEFT JOIN latest_ver lv ON lv.submission_id = s.id
WHERE s.status <> 'DRAFT'
GROUP BY s.election_id, s.polling_unit_id;

GRANT SELECT ON public.v_polling_unit_verification TO anon, authenticated;
