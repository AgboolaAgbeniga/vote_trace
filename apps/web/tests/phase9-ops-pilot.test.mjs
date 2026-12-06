import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { evaluateOperationalHealth } from "../../../packages/shared/src/ops-alerts.ts";

const repoRoot = path.resolve(import.meta.dirname, "../../..");

const BASE_HEALTHY_SNAPSHOT = {
  dbReachable: true,
  dbLatencyMs: 38,
  auditChainAvailable: true,
  auditChainValid: true,
  auditVerifiedRows: 120,
  submissionsTotal: 400,
  submissionsLast15m: 12,
  submissionsLast1h: 45,
  submissionsLast24h: 400,
  stuckConfirmedCount: 0,
  derivativePendingCount: 0,
  derivativeFailedCount: 0,
  documentsRestrictedOrTakenDown: 0,
  transcribePendingCount: 3,
  transcribeClaimedCount: 2,
  adjudicatePendingCount: 1,
  adjudicatePriority1Count: 0,
  expiredClaimsCount: 0,
  discrepanciesOpenCount: 0,
  discrepanciesEscalatedCount: 0,
  activeLegalHoldsCount: 0,
  latestCheckpointCode: "CHK-2027-ABCDEF12",
  latestCheckpointAgeMinutes: 20,
};

test("Phase 9 operational evaluator returns NOMINAL when database, queues, and audit chain are healthy", () => {
  const res = evaluateOperationalHealth(BASE_HEALTHY_SNAPSHOT);
  assert.equal(res.overallSeverity, "NOMINAL");
  assert.deepEqual(res.alerts, []);
});

test("Phase 9 operational evaluator escalates to CRITICAL on unreachable DB or broken audit chain", () => {
  const dbDown = evaluateOperationalHealth({
    ...BASE_HEALTHY_SNAPSHOT,
    dbReachable: false,
    dbLatencyMs: null,
  });
  assert.equal(dbDown.overallSeverity, "CRITICAL");
  assert.ok(dbDown.alerts.some((a) => a.code === "DB_UNREACHABLE"));

  const brokenChain = evaluateOperationalHealth({
    ...BASE_HEALTHY_SNAPSHOT,
    auditChainValid: false,
  });
  assert.equal(brokenChain.overallSeverity, "CRITICAL");
  assert.ok(
    brokenChain.alerts.some(
      (a) =>
        a.code === "AUDIT_CHAIN_BROKEN" &&
        a.recommendedAction === "INSPECT_AUDIT_CHAIN"
    )
  );
});

test("Phase 9 operational evaluator flags ELEVATED alerts and actions on queue, derivative, and checkpoint drift", () => {
  const res = evaluateOperationalHealth({
    ...BASE_HEALTHY_SNAPSHOT,
    stuckConfirmedCount: 4,
    derivativeFailedCount: 2,
    expiredClaimsCount: 3,
    adjudicatePriority1Count: 12,
    latestCheckpointAgeMinutes: 110,
    discrepanciesEscalatedCount: 1,
  });

  assert.equal(res.overallSeverity, "ELEVATED");
  const codes = new Set(res.alerts.map((a) => a.code));
  for (const expected of [
    "STUCK_SUBMISSIONS",
    "DERIVATIVE_FAILURES",
    "EXPIRED_REVIEWER_CLAIMS",
    "PRIORITY1_ADJUDICATION_BACKLOG",
    "STALE_MERKLE_CHECKPOINT",
    "ESCALATED_DISCREPANCIES_ACTIVE",
  ]) {
    assert.ok(codes.has(expected), `Expected alert ${expected}`);
  }
});

test("Phase 9 Command Centre, PWA manifest, CI workflow, readiness/pilot scripts, and runbook exist with zero em-dashes", () => {
  const required = [
    "packages/shared/src/ops-alerts.ts",
    "apps/web/src/lib/ops-repo.ts",
    "apps/web/src/app/api/v1/health/route.ts",
    "apps/web/src/app/api/v1/ops/health/route.ts",
    "apps/web/src/app/api/v1/ops/sweep/route.ts",
    "apps/web/src/app/manifest.ts",
    "apps/web/src/app/ops/page.tsx",
    "apps/web/src/components/ops-command-client.tsx",
    "packages/db/scripts/verify-2027-readiness.mjs",
    "scripts/pilot-simulation-dryrun.mjs",
    ".github/workflows/ci.yml",
    "docs/OPERATIONAL_RUNBOOK_2027.md",
  ];

  for (const rel of required) {
    const full = path.join(repoRoot, rel);
    assert.ok(fs.existsSync(full), `Missing ${rel}`);
    const content = fs.readFileSync(full, "utf-8");
    assert.equal(
      content.includes("\u2014") || content.includes("&mdash;"),
      false,
      `Em-dash detected in ${rel}`
    );
  }
});
