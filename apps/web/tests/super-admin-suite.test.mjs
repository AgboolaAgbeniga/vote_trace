import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  deriveDefaultTicketPriority,
  evaluateDualAdminCosign,
  evaluateLastAdminGuard,
} from "../../../packages/shared/src/admin-ops.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");

test("Super-Admin Suite: Migration 0010 defines staff invites, Four-Eyes approvals, support inbox, Brevo logs, broadcasts, and circuit breakers with RLS", () => {
  const sqlPath = path.join(
    REPO_ROOT,
    "packages/db/migrations/0010_super_admin_suite.sql"
  );
  assert.ok(fs.existsSync(sqlPath), "Migration 0010 SQL must exist");
  const sql = fs.readFileSync(sqlPath, "utf8");

  for (const required of [
    "CREATE TABLE IF NOT EXISTS public.staff_invitations",
    "CREATE TABLE IF NOT EXISTS public.governance_approvals",
    "CREATE TABLE IF NOT EXISTS public.support_tickets",
    "CREATE TABLE IF NOT EXISTS public.support_replies",
    "CREATE TABLE IF NOT EXISTS public.email_delivery_logs",
    "CREATE TABLE IF NOT EXISTS public.site_announcements",
    "CREATE TABLE IF NOT EXISTS public.platform_settings",
    "chk_governance_approvals_distinct_admins",
    "ENABLE ROW LEVEL SECURITY",
  ]) {
    assert.ok(sql.includes(required), `Migration 0010 missing: ${required}`);
  }
  assert.equal(sql.includes("\u2014"), false, "Migration 0010 must contain zero em-dashes");
});

test("Super-Admin Suite: Last-Admin lockout guard and Four-Eyes co-sign separation work strictly", () => {
  const blockLastDemote = evaluateLastAdminGuard({
    targetCurrentRole: "ADMIN",
    targetNextRole: "CITIZEN",
    targetCurrentlyActive: true,
    targetNextActive: true,
    activeAdminCount: 1,
  });
  assert.equal(blockLastDemote.allowed, false);
  assert.match(blockLastDemote.reason ?? "", /Last-Admin/i);

  const blockLastSuspend = evaluateLastAdminGuard({
    targetCurrentRole: "ADMIN",
    targetNextRole: "ADMIN",
    targetCurrentlyActive: true,
    targetNextActive: false,
    activeAdminCount: 1,
  });
  assert.equal(blockLastSuspend.allowed, false);

  const allowWithTwoAdmins = evaluateLastAdminGuard({
    targetCurrentRole: "ADMIN",
    targetNextRole: "AUDITOR",
    targetCurrentlyActive: true,
    targetNextActive: true,
    activeAdminCount: 2,
  });
  assert.equal(allowWithTwoAdmins.allowed, true);

  const blockSelfCosign = evaluateDualAdminCosign("admin-1", "admin-1", "ADMIN");
  assert.equal(blockSelfCosign.allowed, false);
  assert.match(blockSelfCosign.reason ?? "", /Four-Eyes/i);

  const blockAuditorCosign = evaluateDualAdminCosign("admin-1", "auditor-2", "AUDITOR");
  assert.equal(blockAuditorCosign.allowed, false);

  const allowSecondAdmin = evaluateDualAdminCosign("admin-1", "admin-2", "ADMIN");
  assert.equal(allowSecondAdmin.allowed, true);

  assert.equal(deriveDefaultTicketPriority("LEGAL_HOLD_NOTICE"), "URGENT");
  assert.equal(deriveDefaultTicketPriority("SECURITY_DISCLOSURE"), "URGENT");
  assert.equal(deriveDefaultTicketPriority("NDPA_PRIVACY_DELETION"), "HIGH");
  assert.equal(deriveDefaultTicketPriority("GENERAL_SUPPORT"), "NORMAL");
});

test("Super-Admin Suite: all new routes, components, and libraries exist with zero em-dashes", () => {
  const files = [
    "apps/web/src/lib/email-service.ts",
    "apps/web/src/lib/super-admin-repo.ts",
    "apps/web/src/components/admin-superpower-panels.tsx",
    "apps/web/src/components/site-announcement-banner.tsx",
    "apps/web/src/components/contact-form-client.tsx",
    "apps/web/src/components/staff-invite-client.tsx",
    "apps/web/src/app/contact/page.tsx",
    "apps/web/src/app/admin/invite/[token]/page.tsx",
    "apps/web/src/app/api/v1/contact/route.ts",
    "apps/web/src/app/api/v1/announcements/route.ts",
    "apps/web/src/app/api/v1/admin/analytics/onboarding/route.ts",
    "apps/web/src/app/api/v1/admin/users/route.ts",
    "apps/web/src/app/api/v1/admin/users/[id]/route.ts",
    "apps/web/src/app/api/v1/admin/staff-invitations/route.ts",
    "apps/web/src/app/api/v1/admin/tickets/route.ts",
    "apps/web/src/app/api/v1/admin/emails/route.ts",
    "apps/web/src/app/api/v1/webhooks/inbound-email/route.ts",
    "apps/web/src/app/api/v1/admin/settings/route.ts",
    "apps/web/src/app/api/v1/admin/search/route.ts",
    "infra/cloudflare/inbound-email-worker.js",
  ];
  for (const rel of files) {
    const full = path.join(REPO_ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing Super-Admin Suite file: ${rel}`);
    const content = fs.readFileSync(full, "utf8");
    assert.equal(content.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
  }

  const emailsRoute = fs.readFileSync(
    path.join(REPO_ROOT, "apps/web/src/app/api/v1/admin/emails/route.ts"),
    "utf8"
  );
  assert.match(emailsRoute, /export async function GET/);
  assert.match(emailsRoute, /export async function POST/);
  assert.match(emailsRoute, /canMutateGovernance/);

  const inboundWebhook = fs.readFileSync(
    path.join(REPO_ROOT, "apps/web/src/app/api/v1/webhooks/inbound-email/route.ts"),
    "utf8"
  );
  assert.match(inboundWebhook, /timingSafeEqual/);
  assert.match(inboundWebhook, /ingestInboundEmail/);

  const workerSrc = fs.readFileSync(
    path.join(REPO_ROOT, "infra/cloudflare/inbound-email-worker.js"),
    "utf8"
  );
  assert.match(workerSrc, /message\.forward/);
});
