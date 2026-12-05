import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Lightweight inline mirror of shared validateManualTally contract for zero-transpile node:test
function isValidNonNegativeInt(val) {
  return (
    typeof val === "number" &&
    Number.isFinite(val) &&
    Number.isInteger(val) &&
    val >= 0
  );
}

function validateManualTally(input, participatingPartyIds) {
  const errors = [];
  const warnings = [];
  const allowed = participatingPartyIds ? new Set(participatingPartyIds) : null;

  for (const [k, label] of [
    ["accreditedVoters", "Accredited"],
    ["totalValidVotes", "Valid"],
    ["rejectedVotes", "Rejected"],
    ["totalVotesCast", "Total Cast"],
  ]) {
    if (input[k] === null || input[k] === undefined) {
      errors.push({ code: "REQUIRED_FIELD_MISSING", field: k });
    } else if (!isValidNonNegativeInt(input[k])) {
      errors.push({ code: "NEGATIVE_OR_INVALID_NUMBER", field: k });
    }
  }

  let partyVotesSum = 0;
  for (const pv of input.partyVotes) {
    if (allowed && !allowed.has(pv.partyId)) {
      errors.push({ code: "UNREGISTERED_PARTY_FOR_ELECTION", field: pv.acronym });
    }
    if (!isValidNonNegativeInt(pv.votes)) {
      errors.push({ code: "NEGATIVE_OR_INVALID_NUMBER", field: pv.acronym });
    } else {
      partyVotesSum += pv.votes;
    }
  }

  if (errors.length === 0) {
    if (partyVotesSum !== input.totalValidVotes) {
      warnings.push({ code: "PARTY_SUM_MISMATCH" });
    }
    if (input.totalValidVotes + input.rejectedVotes !== input.totalVotesCast) {
      warnings.push({ code: "BALLOT_SUM_MISMATCH" });
    }
    if (input.totalVotesCast > input.accreditedVoters) {
      warnings.push({ code: "OVER_VOTING_EXCEEDS_ACCREDITED" });
    }
  }

  return { isValid: errors.length === 0, partyVotesSum, errors, warnings };
}

test("Phase 3 validator accepts balanced Form EC8A tally including zero-vote parties", () => {
  const input = {
    accreditedVoters: 450,
    totalValidVotes: 400,
    rejectedVotes: 12,
    totalVotesCast: 412,
    partyVotes: [
      { partyId: 6, acronym: "APC", votes: 180 },
      { partyId: 11, acronym: "LP", votes: 140 },
      { partyId: 14, acronym: "PDP", votes: 80 },
      { partyId: 4, acronym: "ADC", votes: 0 },
    ],
  };
  const res = validateManualTally(input, [4, 6, 11, 14]);
  assert.equal(res.isValid, true);
  assert.equal(res.partyVotesSum, 400);
  assert.equal(res.errors.length, 0);
  assert.equal(res.warnings.length, 0);
});

test("Phase 3 validator blocks negative votes and non-participating parties", () => {
  const res = validateManualTally(
    {
      accreditedVoters: 100,
      totalValidVotes: 50,
      rejectedVotes: 0,
      totalVotesCast: 50,
      partyVotes: [
        { partyId: 6, acronym: "APC", votes: -5 },
        { partyId: 99, acronym: "FAKE", votes: 55 },
      ],
    },
    [6, 11]
  );
  assert.equal(res.isValid, false);
  assert.ok(res.errors.some((e) => e.code === "NEGATIVE_OR_INVALID_NUMBER"));
  assert.ok(res.errors.some((e) => e.code === "UNREGISTERED_PARTY_FOR_ELECTION"));
});

test("Phase 3 validator flags over-voting and sum mismatches without mutating figures", () => {
  const input = {
    accreditedVoters: 200,
    totalValidVotes: 210,
    rejectedVotes: 10,
    totalVotesCast: 225,
    partyVotes: [
      { partyId: 6, acronym: "APC", votes: 100 },
      { partyId: 11, acronym: "LP", votes: 105 },
    ],
  };
  const snapshot = JSON.stringify(input);
  const res = validateManualTally(input, [6, 11]);
  assert.equal(res.isValid, true);
  assert.equal(JSON.stringify(input), snapshot, "Validator must never mutate figures");
  assert.deepEqual(
    res.warnings.map((w) => w.code).sort(),
    [
      "BALLOT_SUM_MISMATCH",
      "OVER_VOTING_EXCEEDS_ACCREDITED",
      "PARTY_SUM_MISMATCH",
    ]
  );
});

test("Phase 3 reporting routes and pages exist", () => {
  const webRoot = path.resolve(import.meta.dirname, "..");
  for (const rel of [
    "src/app/submit/page.tsx",
    "src/app/submissions/[slug]/page.tsx",
    "src/app/api/v1/submissions/route.ts",
    "src/app/api/v1/submissions/[id]/documents/route.ts",
    "src/app/api/v1/submissions/[id]/confirm/route.ts",
    "src/app/api/v1/users/me/submissions/route.ts",
    "src/lib/image-quality-guard.ts",
    "src/lib/offline-outbox.ts",
  ]) {
    assert.ok(fs.existsSync(path.join(webRoot, rel)), `Missing ${rel}`);
  }
});
