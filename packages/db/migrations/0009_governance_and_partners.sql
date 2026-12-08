-- =========================================================================
-- VoteTrace Nigeria | Migration 0009: Super-Admin Governance Control Room,
-- Institutional Partner Organizations (International Observers, CSOs,
-- Political Parties, Media), Scoped Read-Only API Keys, Reviewer
-- Accreditation & Cryptographically Sealed Observation Briefings
-- =========================================================================

-- 1. ACCREDITED PARTNER ORGANIZATIONS
CREATE TABLE IF NOT EXISTS public.partner_organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_code VARCHAR(32) UNIQUE NOT NULL,
  name VARCHAR(180) NOT NULL,
  short_name VARCHAR(64) NOT NULL,
  org_type VARCHAR(32) NOT NULL CHECK (
    org_type IN (
      'INTL_OBSERVER_MISSION',
      'DOMESTIC_CSO',
      'POLITICAL_PARTY',
      'ACCREDITED_MEDIA',
      'ACADEMIC_RESEARCH'
    )
  ),
  country_code CHAR(2) NOT NULL DEFAULT 'NG',
  linked_party_id INT NULL REFERENCES public.political_parties(id) ON DELETE RESTRICT,
  accreditation_reference VARCHAR(160),
  official_contact_email TEXT NOT NULL,
  website_url TEXT,
  mission_notes TEXT,
  is_publicly_listed BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING_REVIEW' CHECK (
    status IN ('PENDING_REVIEW', 'ACCREDITED', 'SUSPENDED', 'REVOKED')
  ),
  allowed_scopes TEXT[] NOT NULL DEFAULT ARRAY[
    'read:coverage',
    'read:results',
    'read:discrepancies',
    'read:evidence_bundles',
    'read:integrity_checkpoints',
    'export:bulk'
  ],
  rate_limit_rpm INT NOT NULL DEFAULT 120 CHECK (rate_limit_rpm BETWEEN 10 AND 2000),
  approved_by UUID NULL REFERENCES public.users(id),
  approved_at TIMESTAMPTZ NULL,
  suspended_reason TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_party_org_requires_party CHECK (
    (org_type = 'POLITICAL_PARTY' AND linked_party_id IS NOT NULL)
    OR (org_type <> 'POLITICAL_PARTY' AND linked_party_id IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_partner_orgs_status
  ON public.partner_organizations(status, is_publicly_listed);

-- 2. MULTI-TENANT PARTNER MEMBERSHIPS
CREATE TABLE IF NOT EXISTS public.partner_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.partner_organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  member_role VARCHAR(32) NOT NULL DEFAULT 'OBSERVER_ANALYST' CHECK (
    member_role IN (
      'ORG_ADMIN',
      'OBSERVER_ANALYST',
      'FIELD_COORDINATOR',
      'READ_ONLY_DELEGATE'
    )
  ),
  assigned_state_ids INT[] NOT NULL DEFAULT '{}',
  status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
  invited_by UUID NULL REFERENCES public.users(id),
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_partner_memberships_user
  ON public.partner_memberships(user_id, status);
CREATE INDEX IF NOT EXISTS idx_partner_memberships_org
  ON public.partner_memberships(organization_id, status);

-- 3. SINGLE-USE SHA-256 DELEGATION INVITATIONS
CREATE TABLE IF NOT EXISTS public.partner_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.partner_organizations(id) ON DELETE CASCADE,
  invited_email TEXT NOT NULL,
  member_role VARCHAR(32) NOT NULL DEFAULT 'OBSERVER_ANALYST' CHECK (
    member_role IN (
      'ORG_ADMIN',
      'OBSERVER_ANALYST',
      'FIELD_COORDINATOR',
      'READ_ONLY_DELEGATE'
    )
  ),
  assigned_state_ids INT[] NOT NULL DEFAULT '{}',
  token_hash CHAR(64) UNIQUE NOT NULL,
  invited_by UUID NOT NULL REFERENCES public.users(id),
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_by_user_id UUID NULL REFERENCES public.users(id),
  accepted_at TIMESTAMPTZ NULL,
  revoked_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_partner_invitations_org
  ON public.partner_invitations(organization_id, created_at DESC);

-- 4. SCOPED READ-ONLY PARTNER API KEYS (HASHED ONLY)
CREATE TABLE IF NOT EXISTS public.partner_api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.partner_organizations(id) ON DELETE CASCADE,
  label VARCHAR(120) NOT NULL,
  key_prefix VARCHAR(24) NOT NULL,
  key_hash CHAR(64) UNIQUE NOT NULL,
  scopes TEXT[] NOT NULL DEFAULT ARRAY['read:coverage', 'read:results', 'read:discrepancies'],
  rate_limit_rpm INT NOT NULL DEFAULT 120 CHECK (rate_limit_rpm BETWEEN 10 AND 2000),
  created_by UUID NOT NULL REFERENCES public.users(id),
  expires_at TIMESTAMPTZ NULL,
  last_used_at TIMESTAMPTZ NULL,
  request_count BIGINT NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  revoked_at TIMESTAMPTZ NULL,
  revoked_by UUID NULL REFERENCES public.users(id),
  revoked_reason TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_partner_api_keys_org
  ON public.partner_api_keys(organization_id, revoked_at);

-- 5. IN-APP INDEPENDENT REVIEWER ACCREDITATION APPLICATIONS
CREATE TABLE IF NOT EXISTS public.reviewer_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  organization_name VARCHAR(160),
  state_ids INT[] NOT NULL DEFAULT '{}',
  languages TEXT[] NOT NULL DEFAULT ARRAY['en'],
  motivation TEXT NOT NULL,
  non_partisan_attestation BOOLEAN NOT NULL CHECK (non_partisan_attestation = true),
  attestation_version VARCHAR(32) NOT NULL DEFAULT '2027.1-non-partisan',
  attested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (
    status IN ('PENDING', 'APPROVED', 'REJECTED', 'REVOKED')
  ),
  reviewed_by UUID NULL REFERENCES public.users(id),
  reviewed_at TIMESTAMPTZ NULL,
  decision_notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviewer_apps_status
  ON public.reviewer_applications(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviewer_apps_user
  ON public.reviewer_applications(user_id, created_at DESC);

-- 6. CRYPTOGRAPHICALLY SEALED OBSERVATION BRIEFINGS & SHARED REPORTS
CREATE TABLE IF NOT EXISTS public.partner_shared_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_code VARCHAR(32) UNIQUE NOT NULL,
  organization_id UUID NULL REFERENCES public.partner_organizations(id) ON DELETE SET NULL,
  created_by_user_id UUID NOT NULL REFERENCES public.users(id),
  election_id UUID NULL REFERENCES public.elections(id) ON DELETE SET NULL,
  title VARCHAR(180) NOT NULL,
  scope_level VARCHAR(24) NOT NULL CHECK (
    scope_level IN ('NATIONAL', 'ZONE', 'STATE', 'LGA', 'CONSTITUENCY', 'POLLING_UNIT')
  ),
  scope_label VARCHAR(160) NOT NULL,
  snapshot_payload JSONB NOT NULL,
  snapshot_sha256 CHAR(64) NOT NULL,
  checkpoint_code VARCHAR(36) NULL,
  visibility VARCHAR(24) NOT NULL DEFAULT 'ORG_ONLY' CHECK (
    visibility IN ('ORG_ONLY', 'TOKEN_LINK', 'PUBLIC')
  ),
  share_token_hash CHAR(64) NULL,
  expires_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_partner_reports_org
  ON public.partner_shared_reports(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partner_reports_code
  ON public.partner_shared_reports(report_code);

-- =========================================================================
-- 7. CONFLICT-OF-INTEREST FIREWALL TRIGGERS (NON-PARTISAN ADJUDICATION)
-- =========================================================================
CREATE OR REPLACE FUNCTION public.guard_reviewer_non_partisan_on_users()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IN ('INDEPENDENT_REVIEWER', 'AUDITOR') THEN
    IF EXISTS (
      SELECT 1
      FROM public.partner_memberships pm
      JOIN public.partner_organizations po ON po.id = pm.organization_id
      WHERE pm.user_id = NEW.id
        AND pm.status = 'ACTIVE'
        AND po.org_type = 'POLITICAL_PARTY'
        AND po.status IN ('PENDING_REVIEW', 'ACCREDITED')
    ) THEN
      RAISE EXCEPTION 'Conflict of interest: active POLITICAL_PARTY delegates cannot hold % role.', NEW.role;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_reviewer_non_partisan_on_users ON public.users;
CREATE TRIGGER trg_guard_reviewer_non_partisan_on_users
  BEFORE INSERT OR UPDATE OF role ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_reviewer_non_partisan_on_users();

CREATE OR REPLACE FUNCTION public.guard_reviewer_non_partisan_on_membership()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org_type VARCHAR(32);
  v_user_role user_role;
BEGIN
  IF NEW.status = 'ACTIVE' THEN
    SELECT org_type INTO v_org_type
    FROM public.partner_organizations
    WHERE id = NEW.organization_id;

    IF v_org_type = 'POLITICAL_PARTY' THEN
      SELECT role INTO v_user_role
      FROM public.users
      WHERE id = NEW.user_id;

      IF v_user_role IN ('INDEPENDENT_REVIEWER', 'AUDITOR') THEN
        RAISE EXCEPTION 'Conflict of interest: users with % role cannot join a POLITICAL_PARTY organization.', v_user_role;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_reviewer_non_partisan_on_membership ON public.partner_memberships;
CREATE TRIGGER trg_guard_reviewer_non_partisan_on_membership
  BEFORE INSERT OR UPDATE OF status ON public.partner_memberships
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_reviewer_non_partisan_on_membership();

-- =========================================================================
-- 8. IMMUTABILITY TRIGGER ON SEALED OBSERVATION BRIEFINGS
-- =========================================================================
CREATE OR REPLACE FUNCTION public.guard_partner_shared_reports_immutable()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'partner_shared_reports records are immutable and cannot be deleted.';
  END IF;

  IF NEW.report_code IS DISTINCT FROM OLD.report_code
     OR NEW.organization_id IS DISTINCT FROM OLD.organization_id
     OR NEW.created_by_user_id IS DISTINCT FROM OLD.created_by_user_id
     OR NEW.election_id IS DISTINCT FROM OLD.election_id
     OR NEW.title IS DISTINCT FROM OLD.title
     OR NEW.scope_level IS DISTINCT FROM OLD.scope_level
     OR NEW.scope_label IS DISTINCT FROM OLD.scope_label
     OR NEW.snapshot_payload IS DISTINCT FROM OLD.snapshot_payload
     OR NEW.snapshot_sha256 IS DISTINCT FROM OLD.snapshot_sha256
     OR NEW.checkpoint_code IS DISTINCT FROM OLD.checkpoint_code
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Sealed report payload, code, and SHA-256 digest are immutable.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_partner_shared_reports_immutable ON public.partner_shared_reports;
CREATE TRIGGER trg_partner_shared_reports_immutable
  BEFORE UPDATE OR DELETE ON public.partner_shared_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_partner_shared_reports_immutable();

-- =========================================================================
-- 9. ROW-LEVEL SECURITY (STRICT MULTI-TENANT ISOLATION)
-- =========================================================================
ALTER TABLE public.partner_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviewer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_shared_reports ENABLE ROW LEVEL SECURITY;

-- partner_organizations: public sees ONLY opt-in accredited orgs; members see own org; admins/auditors see all
DROP POLICY IF EXISTS partner_orgs_select_policy ON public.partner_organizations;
CREATE POLICY partner_orgs_select_policy ON public.partner_organizations
  FOR SELECT USING (
    (status = 'ACCREDITED' AND is_publicly_listed = true)
    OR EXISTS (
      SELECT 1 FROM public.partner_memberships pm
      WHERE pm.organization_id = partner_organizations.id
        AND pm.user_id = auth.uid()
        AND pm.status = 'ACTIVE'
    )
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

-- partner_memberships: strictly tenant-isolated
DROP POLICY IF EXISTS partner_memberships_select_policy ON public.partner_memberships;
CREATE POLICY partner_memberships_select_policy ON public.partner_memberships
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.partner_memberships self_pm
      WHERE self_pm.organization_id = partner_memberships.organization_id
        AND self_pm.user_id = auth.uid()
        AND self_pm.status = 'ACTIVE'
    )
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

-- partner_invitations: only org admins of that org or platform ADMIN/AUDITOR
DROP POLICY IF EXISTS partner_invitations_select_policy ON public.partner_invitations;
CREATE POLICY partner_invitations_select_policy ON public.partner_invitations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.partner_memberships self_pm
      WHERE self_pm.organization_id = partner_invitations.organization_id
        AND self_pm.user_id = auth.uid()
        AND self_pm.status = 'ACTIVE'
        AND self_pm.member_role = 'ORG_ADMIN'
    )
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

-- partner_api_keys: only org admins of that org or platform ADMIN/AUDITOR
DROP POLICY IF EXISTS partner_api_keys_select_policy ON public.partner_api_keys;
CREATE POLICY partner_api_keys_select_policy ON public.partner_api_keys
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.partner_memberships self_pm
      WHERE self_pm.organization_id = partner_api_keys.organization_id
        AND self_pm.user_id = auth.uid()
        AND self_pm.status = 'ACTIVE'
        AND self_pm.member_role = 'ORG_ADMIN'
    )
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

-- reviewer_applications: applicant reads own, ADMIN/AUDITOR reads all
DROP POLICY IF EXISTS reviewer_apps_select_policy ON public.reviewer_applications;
CREATE POLICY reviewer_apps_select_policy ON public.reviewer_applications
  FOR SELECT USING (
    user_id = auth.uid()
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

-- partner_shared_reports: PUBLIC visible to all, ORG_ONLY visible to org members, ADMIN/AUDITOR sees all
DROP POLICY IF EXISTS partner_reports_select_policy ON public.partner_shared_reports;
CREATE POLICY partner_reports_select_policy ON public.partner_shared_reports
  FOR SELECT USING (
    visibility = 'PUBLIC'
    OR (
      organization_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.partner_memberships self_pm
        WHERE self_pm.organization_id = partner_shared_reports.organization_id
          AND self_pm.user_id = auth.uid()
          AND self_pm.status = 'ACTIVE'
      )
    )
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );
