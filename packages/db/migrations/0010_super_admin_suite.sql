-- =========================================================================
-- VoteTrace Nigeria | Migration 0010: Superpower Super-Admin Control Room
-- Multi-Admin Team Invites, Four-Eyes Governance Approvals, Unified Support
-- & Email Inbox, Outbound Brevo Delivery Logs, Live Site Broadcast Banners,
-- and Election-Day Circuit Breakers (platform_settings)
-- =========================================================================

-- 1. SINGLE-USE SHA-256 STAFF INVITATIONS (ADMIN / AUDITOR TEAM EXPANSION)
CREATE TABLE IF NOT EXISTS public.staff_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invited_email TEXT NOT NULL,
  target_role user_role NOT NULL CHECK (target_role IN ('AUDITOR', 'ADMIN')),
  token_hash CHAR(64) UNIQUE NOT NULL,
  invited_by UUID NOT NULL REFERENCES public.users(id),
  note TEXT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_by UUID NULL REFERENCES public.users(id),
  accepted_at TIMESTAMPTZ NULL,
  revoked_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_staff_invitations_status
  ON public.staff_invitations(created_at DESC);

-- 2. FOUR-EYES ("2-ADMIN") DUAL-CONTROL GOVERNANCE APPROVAL QUEUE
CREATE TABLE IF NOT EXISTS public.governance_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_type VARCHAR(48) NOT NULL CHECK (
    action_type IN (
      'PROMOTE_ADMIN',
      'DEMOTE_ADMIN',
      'RELEASE_LEGAL_HOLD',
      'TOGGLE_EMERGENCY_READ_ONLY',
      'ANONYMIZE_USER_NDPA'
    )
  ),
  target_entity_table VARCHAR(64) NOT NULL,
  target_entity_id TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  reason TEXT NOT NULL,
  requested_by UUID NOT NULL REFERENCES public.users(id),
  approved_by UUID NULL REFERENCES public.users(id),
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (
    status IN ('PENDING', 'APPROVED', 'REJECTED', 'EXPIRED')
  ),
  decision_notes TEXT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '48 hours'),
  decided_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_governance_approvals_distinct_admins CHECK (
    approved_by IS NULL OR approved_by <> requested_by
  )
);

CREATE INDEX IF NOT EXISTS idx_governance_approvals_status
  ON public.governance_approvals(status, created_at DESC);

-- 3. UNIFIED SUPPORT, OBSERVER, PRESS & NDPA INBOX TICKETS
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_code VARCHAR(32) UNIQUE NOT NULL,
  category VARCHAR(40) NOT NULL CHECK (
    category IN (
      'GENERAL_SUPPORT',
      'OBSERVER_PARTNER_INQUIRY',
      'NDPA_PRIVACY_DELETION',
      'MEDIA_PRESS',
      'LEGAL_HOLD_NOTICE',
      'SECURITY_DISCLOSURE'
    )
  ),
  sender_name VARCHAR(140) NOT NULL,
  sender_email TEXT NOT NULL,
  organization_name VARCHAR(160) NULL,
  subject VARCHAR(200) NOT NULL,
  message_body TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'OPEN' CHECK (
    status IN ('OPEN', 'IN_PROGRESS', 'WAITING_ON_SENDER', 'RESOLVED', 'SPAM')
  ),
  priority VARCHAR(16) NOT NULL DEFAULT 'NORMAL' CHECK (
    priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')
  ),
  assigned_admin_id UUID NULL REFERENCES public.users(id),
  user_id UUID NULL REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ NULL
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_status
  ON public.support_tickets(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_category
  ON public.support_tickets(category, created_at DESC);

-- 4. THREADED SUPPORT REPLIES & INTERNAL STAFF NOTES
CREATE TABLE IF NOT EXISTS public.support_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  author_user_id UUID NOT NULL REFERENCES public.users(id),
  is_internal_note BOOLEAN NOT NULL DEFAULT false,
  body TEXT NOT NULL,
  delivery_status VARCHAR(24) NOT NULL DEFAULT 'INTERNAL' CHECK (
    delivery_status IN ('INTERNAL', 'SENT', 'FAILED', 'LOGGED_ONLY')
  ),
  brevo_message_id TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_replies_ticket
  ON public.support_replies(ticket_id, created_at ASC);

-- 5. OUTBOUND TRANSACTIONAL EMAIL DELIVERY & RETRY LOG
CREATE TABLE IF NOT EXISTS public.email_delivery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_email TEXT NOT NULL,
  subject VARCHAR(240) NOT NULL,
  body_text TEXT NOT NULL,
  template_category VARCHAR(48) NOT NULL,
  related_entity_id TEXT NULL,
  provider VARCHAR(32) NOT NULL DEFAULT 'BREVO_API',
  status VARCHAR(24) NOT NULL CHECK (status IN ('SENT', 'FAILED', 'LOGGED_ONLY')),
  provider_message_id TEXT NULL,
  error_message TEXT NULL,
  attempt_count INT NOT NULL DEFAULT 1 CHECK (attempt_count >= 1),
  created_by UUID NULL REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_email_delivery_status
  ON public.email_delivery_logs(status, created_at DESC);

-- 6. LIVE SITE-WIDE CIVIC BROADCAST BANNERS
CREATE TABLE IF NOT EXISTS public.site_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  severity VARCHAR(16) NOT NULL DEFAULT 'INFO' CHECK (
    severity IN ('INFO', 'SUCCESS', 'WARNING')
  ),
  cta_label VARCHAR(64) NULL,
  cta_href TEXT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ NULL,
  created_by UUID NOT NULL REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_site_announcements_active
  ON public.site_announcements(is_active, starts_at DESC);

-- 7. PLATFORM CIRCUIT-BREAKER & GOVERNANCE SETTINGS (SINGLETON ROW id = 1)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  submissions_paused BOOLEAN NOT NULL DEFAULT false,
  submissions_pause_reason TEXT NULL,
  registrations_paused BOOLEAN NOT NULL DEFAULT false,
  registrations_pause_reason TEXT NULL,
  require_dual_admin_approval BOOLEAN NOT NULL DEFAULT false,
  updated_by UUID NULL REFERENCES public.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.platform_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- =========================================================================
-- 8. ROW-LEVEL SECURITY (STRICT ADMIN / AUDITOR GOVERNANCE ISOLATION)
-- =========================================================================
ALTER TABLE public.staff_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.governance_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS staff_invitations_admin_select ON public.staff_invitations;
CREATE POLICY staff_invitations_admin_select ON public.staff_invitations
  FOR SELECT USING (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

DROP POLICY IF EXISTS governance_approvals_admin_select ON public.governance_approvals;
CREATE POLICY governance_approvals_admin_select ON public.governance_approvals
  FOR SELECT USING (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

DROP POLICY IF EXISTS support_tickets_admin_select ON public.support_tickets;
CREATE POLICY support_tickets_admin_select ON public.support_tickets
  FOR SELECT USING (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

DROP POLICY IF EXISTS support_replies_admin_select ON public.support_replies;
CREATE POLICY support_replies_admin_select ON public.support_replies
  FOR SELECT USING (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

DROP POLICY IF EXISTS email_delivery_logs_admin_select ON public.email_delivery_logs;
CREATE POLICY email_delivery_logs_admin_select ON public.email_delivery_logs
  FOR SELECT USING (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

DROP POLICY IF EXISTS site_announcements_public_select ON public.site_announcements;
CREATE POLICY site_announcements_public_select ON public.site_announcements
  FOR SELECT USING (
    (
      is_active = true
      AND starts_at <= now()
      AND (ends_at IS NULL OR ends_at > now())
    )
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );

DROP POLICY IF EXISTS platform_settings_admin_select ON public.platform_settings;
CREATE POLICY platform_settings_admin_select ON public.platform_settings
  FOR SELECT USING (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('ADMIN', 'AUDITOR')
  );
