import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DB_COLLATION_LEVELS,
  DB_COMPARISON_LEVELS,
  DB_DISCREPANCY_CATEGORIES,
  DB_DISCREPANCY_REVIEW_STATUSES,
  reconcileCollationRollup,
  reconcilePollingUnitRecord,
} from "../../../packages/shared/src/reconciliation-engine.ts";

const repoRoot = path.resolve(import.meta.dirname, "../../..");
const migration0002 = fs.readFileSync(
  path.join(repoRoot, "packages/db/migrations/0002_hardening.sql"),
  "utf-8"
);
const migration0006 = fs.readFileSync(
  path.join(repoRoot, "packages/db/migrations/0006_phase6_reconciliation.sql"),
  "utf-8"
);
const migrateScript = fs.readFileSync(
  path.join(repoRoot, "packages/db/scripts/migrate-and-seed.mjs"),
  "utf-8"
);

const ACCUSATORY_PATTERN = /\b(fraud|rigged|stolen|winner|manipulated|corrupt)\b/i;

test("Phase 6 exact PU match (including 0 vs omitted party) produces zero discrepancies", () => {
  const res = reconcilePollingUnitRecord({
    citizenTally: {
      accreditedVoters: 420,
      totalValidVotes: 380,
      rejectedVotes: 10,
      totalVotesCast: 390,
      partyVotes: [
        { partyId: 6, votes: 210 },
        { partyId: 14, votes: 170 },
      ],
    },
    officialTally: {
      accreditedVoters: 420,
      totalValidVotes: 380,
      rejectedVotes: 10,
      totalVotesCast: 390,
      partyVotes: [
        { partyId: 6, votes: 210 },
        { partyId: 14, votes: 170 },
        { partyId: 11, votes: 0 }, // Zero-vote party omitted by citizen
      ],
    },
    partyAcronymById: { 6: "APC", 11: "LP", 14: "PDP" },
    citizenSourceBasis: "CORROBORATED_CONSENSUS",
  });

  assert.equal(res.hasDiscrepancy, false);
  assert.equal(res.primaryCategory, null);
  assert.deepEqual(res.partyDifferences, []);
  assert.deepEqual(res.summaryDifferences, []);
  assert.equal(ACCUSATORY_PATTERN.test(res.factualSummary), false);
});

test("Phase 6 PU party delta, summary delta, and official over-voting follow deterministic precedence and neutral copy", () => {
  const res = reconcilePollingUnitRecord({
    citizenTally: {
      accreditedVoters: 300,
      totalValidVotes: 250,
      rejectedVotes: 10,
      totalVotesCast: 260,
      partyVotes: [
        { partyId: 6, votes: 140 },
        { partyId: 14, votes: 110 },
      ],
    },
    officialTally: {
      accreditedVoters: 300,
      totalValidVotes: 300,
      rejectedVotes: 15,
      totalVotesCast: 315, // exceeds accreditedVoters (300)
      partyVotes: [
        { partyId: 6, votes: 190 }, // +50
        { partyId: 14, votes: 110 },
      ],
    },
    partyAcronymById: { 6: "APC", 14: "PDP" },
    citizenSourceBasis: "VERIFIED_DOUBLE_ENTRY",
    hasCompetingCitizenClusters: true,
  });

  assert.equal(res.hasDiscrepancy, true);
  assert.equal(res.primaryCategory, "OFFICIAL_OVER_VOTING");
  assert.deepEqual(res.categories, [
    "OFFICIAL_OVER_VOTING",
    "PARTY_SCORE_DELTA",
    "SUMMARY_TOTAL_DELTA",
  ]);
  assert.equal(res.maxAbsolutePartyDelta, 50);
  assert.equal(res.partyDifferences.length, 1);
  assert.equal(res.partyDifferences[0].delta, 50);
  assert.equal(res.summaryDifferences.length, 3);
  assert.equal(ACCUSATORY_PATTERN.test(res.factualSummary), false);
  assert.ok(res.factualSummary.includes("+50"));
});

test("Phase 6 partial collation coverage avoids false positives unless lower bound is exceeded", () => {
  const pending = reconcileCollationRollup({
    level: "WARD",
    ingestedChildCount: 2,
    expectedChildCount: 5,
    childOfficialTallies: [
      {
        accreditedVoters: 200,
        totalValidVotes: 150,
        rejectedVotes: 5,
        totalVotesCast: 155,
        partyVotes: [{ partyId: 6, votes: 100 }, { partyId: 14, votes: 50 }],
      },
      {
        accreditedVoters: 180,
        totalValidVotes: 140,
        rejectedVotes: 4,
        totalVotesCast: 144,
        partyVotes: [{ partyId: 6, votes: 80 }, { partyId: 14, votes: 60 }],
      },
    ],
    parentCollationTally: {
      accreditedVoters: 900,
      totalValidVotes: 700,
      rejectedVotes: 20,
      totalVotesCast: 720,
      partyVotes: [{ partyId: 6, votes: 400 }, { partyId: 14, votes: 300 }],
    },
    partyAcronymById: { 6: "APC", 14: "PDP" },
  });

  assert.equal(pending.coverageStatus, "PARTIAL_COVERAGE_PENDING");
  assert.equal(pending.hasDiscrepancy, false);
  assert.equal(ACCUSATORY_PATTERN.test(pending.factualSummary), false);

  // Lower-bound violation: sum of 2 PUs (APC=350) already exceeds Ward EC8B (APC=300)
  const lowerBoundViolated = reconcileCollationRollup({
    level: "WARD",
    ingestedChildCount: 2,
    expectedChildCount: 5,
    childOfficialTallies: [
      {
        accreditedVoters: 200,
        totalValidVotes: 200,
        rejectedVotes: 0,
        totalVotesCast: 200,
        partyVotes: [{ partyId: 6, votes: 200 }],
      },
      {
        accreditedVoters: 150,
        totalValidVotes: 150,
        rejectedVotes: 0,
        totalVotesCast: 150,
        partyVotes: [{ partyId: 6, votes: 150 }],
      },
    ],
    parentCollationTally: {
      accreditedVoters: 500,
      totalValidVotes: 300,
      rejectedVotes: 0,
      totalVotesCast: 300,
      partyVotes: [{ partyId: 6, votes: 300 }],
    },
    partyAcronymById: { 6: "APC" },
  });

  assert.equal(lowerBoundViolated.coverageStatus, "PARTIAL_COVERAGE_PENDING");
  assert.equal(lowerBoundViolated.hasDiscrepancy, true);
  assert.equal(
    lowerBoundViolated.primaryCategory,
    "COLLATION_ARITHMETIC_MISMATCH"
  );
  assert.equal(lowerBoundViolated.partyDifferences[0].delta, -50);
  assert.equal(ACCUSATORY_PATTERN.test(lowerBoundViolated.factualSummary), false);
});

test("Phase 6 complete collation roll-up detects exact mismatch and missing corroborated PU", () => {
  const res = reconcileCollationRollup({
    level: "WARD",
    ingestedChildCount: 2,
    expectedChildCount: 2,
    childOfficialTallies: [
      {
        accreditedVoters: 100,
        totalValidVotes: 90,
        rejectedVotes: 2,
        totalVotesCast: 92,
        partyVotes: [{ partyId: 6, votes: 50 }, { partyId: 14, votes: 40 }],
      },
      {
        accreditedVoters: 120,
        totalValidVotes: 110,
        rejectedVotes: 3,
        totalVotesCast: 113,
        partyVotes: [{ partyId: 6, votes: 60 }, { partyId: 14, votes: 50 }],
      },
    ],
    parentCollationTally: {
      accreditedVoters: 220,
      totalValidVotes: 230, // child sum is 200 -> +30
      rejectedVotes: 5,
      totalVotesCast: 235, // exceeds accreditedVoters (220) -> OFFICIAL_OVER_VOTING
      partyVotes: [{ partyId: 6, votes: 140 }, { partyId: 14, votes: 90 }],
    },
    partyAcronymById: { 6: "APC", 14: "PDP" },
    missingCorroboratedPuCodes: ["24-08-05-003"],
  });

  assert.equal(res.coverageStatus, "COMPLETE");
  assert.equal(res.hasDiscrepancy, true);
  assert.equal(res.primaryCategory, "OFFICIAL_OVER_VOTING");
  assert.deepEqual(res.categories, [
    "OFFICIAL_OVER_VOTING",
    "COLLATION_ARITHMETIC_MISMATCH",
    "MISSING_POLLING_UNIT_IN_COLLATION",
  ]);
  assert.equal(ACCUSATORY_PATTERN.test(res.factualSummary), false);
});

test("Phase 6 migration 0006, DB vocabulary parity, and --migrate-only protection", () => {
  for (const status of DB_DISCREPANCY_REVIEW_STATUSES) {
    assert.ok(migration0002.includes(`'${status}'`), `0002 missing status ${status}`);
  }
  for (const lvl of DB_COLLATION_LEVELS) {
    assert.ok(migration0006.includes(`'${lvl}'`), `0006 missing collation level ${lvl}`);
  }
  for (const lvl of DB_COMPARISON_LEVELS) {
    assert.ok(migration0006.includes(`'${lvl}'`), `0006 missing comparison level ${lvl}`);
  }
  for (const cat of DB_DISCREPANCY_CATEGORIES) {
    assert.ok(migration0006.includes(`'${cat}'`), `0006 missing category ${cat}`);
  }

  for (const marker of [
    "chk_collation_scope_not_null",
    "trg_official_inec_immutable",
    "trg_collation_records_immutable",
    "guard_discrepancy_reports",
    "idx_disc_unique_pu",
    "idx_disc_unique_collation",
    "idx_collation_unique_ward_ver",
    "public_read_discrepancy_reports",
  ]) {
    assert.ok(migration0006.includes(marker), `0006 missing ${marker}`);
  }

  assert.ok(
    migrateScript.includes("--migrate-only"),
    "migrate-and-seed.mjs must support --migrate-only"
  );
});

test("Phase 6 routes, components, CLI script exist and contain zero em-dashes", () => {
  const required = [
    "packages/db/migrations/0006_phase6_reconciliation.sql",
    "packages/shared/src/reconciliation-engine.ts",
    "apps/web/src/lib/reconciliation-repo.ts",
    "apps/web/src/app/api/v1/discrepancies/route.ts",
    "apps/web/src/app/api/v1/discrepancies/[id]/route.ts",
    "apps/web/src/app/api/v1/official-results/route.ts",
    "apps/web/src/app/discrepancies/page.tsx",
    "apps/web/src/components/discrepancies-client.tsx",
    "apps/web/src/app/discrepancies/[id]/page.tsx",
    "apps/web/src/components/discrepancy-status-panel.tsx",
    "packages/db/scripts/import-official-results.mjs",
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
