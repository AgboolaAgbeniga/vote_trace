import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  computeReportSnapshotSha256,
  escapeCsvCell,
  evaluateReviewerEligibility,
  isValidPartnerApiKeyFormat,
  rowsToCsv,
  sanitizeScopes,
  verifyReportSnapshot,
} from "../../../packages/shared/src/governance.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");

test("Cutover #19: Migration 0009 defines multi-tenant partner tables, RLS, party-conflict triggers, and report immutability", () => {
  const sqlPath = path.join(
    REPO_ROOT,
    "packages/db/migrations/0009_governance_and_partners.sql"
  );
  assert.ok(fs.existsSync(sqlPath), "Migration 0009 SQL must exist");
  const sql = fs.readFileSync(sqlPath, "utf8");

  for (const required of [
    "CREATE TABLE IF NOT EXISTS public.partner_organizations",
    "CREATE TABLE IF NOT EXISTS public.partner_memberships",
    "CREATE TABLE IF NOT EXISTS public.partner_invitations",
    "CREATE TABLE IF NOT EXISTS public.partner_api_keys",
    "CREATE TABLE IF NOT EXISTS public.reviewer_applications",
    "CREATE TABLE IF NOT EXISTS public.partner_shared_reports",
    "is_publicly_listed BOOLEAN NOT NULL DEFAULT false",
    "trg_guard_reviewer_non_partisan_on_users",
    "trg_guard_reviewer_non_partisan_on_membership",
    "trg_partner_shared_reports_immutable",
    "ENABLE ROW LEVEL SECURITY",
  ]) {
    assert.ok(sql.includes(required), `Migration 0009 missing: ${required}`);
  }
  assert.equal(sql.includes("\u2014"), false, "Migration 0009 must contain zero em-dashes");
});

test("Cutover #19: canonical report SHA-256 sealing is order-independent and rejects tampering", () => {
  const payloadA = {
    scopeLevel: "NATIONAL",
    nationalSummary: { totalPollingUnits: 176846, reportingPollingUnits: 1200 },
    generatedAt: "2027-02-25T18:00:00.000Z",
  };
  const payloadB = {
    generatedAt: "2027-02-25T18:00:00.000Z",
    nationalSummary: { reportingPollingUnits: 1200, totalPollingUnits: 176846 },
    scopeLevel: "NATIONAL",
  };

  const hashA = computeReportSnapshotSha256(payloadA);
  const hashB = computeReportSnapshotSha256(payloadB);
  assert.equal(hashA.length, 64);
  assert.equal(hashA, hashB, "Canonical JSON SHA-256 must be invariant to key order");
  assert.equal(verifyReportSnapshot(payloadB, hashA), true);

  const tampered = {
    ...payloadA,
    nationalSummary: { totalPollingUnits: 176846, reportingPollingUnits: 1201 },
  };
  assert.equal(verifyReportSnapshot(tampered, hashA), false, "Tampered payload must fail verification");
});

test("Cutover #19: conflict-of-interest firewall blocks POLITICAL_PARTY delegates, validates API keys, and neutralizes CSV formula injection", () => {
  const blocked = evaluateReviewerEligibility({
    currentRole: "CITIZEN",
    activeOrgTypes: ["POLITICAL_PARTY"],
    nonPartisanAttestation: true,
  });
  assert.equal(blocked.eligible, false);
  assert.match(blocked.blockingReason ?? "", /Conflict of interest/i);

  const noAttest = evaluateReviewerEligibility({
    currentRole: "CITIZEN",
    activeOrgTypes: ["INTL_OBSERVER_MISSION"],
    nonPartisanAttestation: false,
  });
  assert.equal(noAttest.eligible, false);

  const allowed = evaluateReviewerEligibility({
    currentRole: "CITIZEN",
    activeOrgTypes: ["INTL_OBSERVER_MISSION", "DOMESTIC_CSO"],
    nonPartisanAttestation: true,
  });
  assert.equal(allowed.eligible, true);

  assert.equal(
    isValidPartnerApiKeyFormat("vtn_live_a1b2c3d4_" + "A".repeat(43)),
    true
  );
  assert.equal(isValidPartnerApiKeyFormat("sk_live_invalid"), false);

  const scopes = sanitizeScopes(
    ["read:coverage", "write:admin", "export:bulk"],
    ["read:coverage", "export:bulk"]
  );
  assert.deepEqual(scopes, ["read:coverage", "export:bulk"]);

  assert.equal(escapeCsvCell("=CMD|' /C calc'!A0"), "'=CMD|' /C calc'!A0");
  const csv = rowsToCsv(["code", "note"], [
    { code: "DSC-2027-01", note: "+malicious,value" },
  ]);
  assert.ok(csv.includes("\"'"), "CSV must neutralize leading formula characters");
});

test("Cutover #19: Admin Control Room, Partner Portal, Invite, and Report routes exist with zero em-dashes", () => {
  const files = [
    "apps/web/src/lib/governance-repo.ts",
    "apps/web/src/lib/partner-api-auth.ts",
    "apps/web/src/app/admin/page.tsx",
    "apps/web/src/components/admin-control-room-client.tsx",
    "apps/web/src/app/partners/page.tsx",
    "apps/web/src/components/partner-portal-client.tsx",
    "apps/web/src/app/partners/invite/[token]/page.tsx",
    "apps/web/src/components/partner-invite-client.tsx",
    "apps/web/src/app/reports/[code]/page.tsx",
    "apps/web/src/components/verifiable-report-client.tsx",
    "apps/web/src/app/api/v1/admin/pulse/route.ts",
    "apps/web/src/app/api/v1/admin/partners/route.ts",
    "apps/web/src/app/api/v1/partner/exports/[dataset]/route.ts",
    "apps/web/src/app/api/v1/reports/[code]/route.ts",
  ];
  for (const rel of files) {
    const full = path.join(REPO_ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing governance/partner file: ${rel}`);
    const content = fs.readFileSync(full, "utf8");
    assert.equal(content.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
  }
});
