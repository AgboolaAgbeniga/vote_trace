#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Phase 9 Isolated In-Memory Multi-State Pilot Simulation
 *
 * Strictly zero database writes and zero disk mutations: exercises Phases 3 through 9
 * pure deterministic engines end-to-end across 4 pilot states (Lagos, Kano, Rivers, FCT).
 *
 * Usage:
 *   pnpm.cmd test:pilot
 */

import assert from "node:assert/strict";
import {
  computePollingUnitConsensus,
  evaluateVerificationRules,
  resolveTranscriptions,
} from "../packages/shared/src/verification-rules.ts";
import {
  reconcileCollationRollup,
  reconcilePollingUnitRecord,
} from "../packages/shared/src/reconciliation-engine.ts";
import { classifyAssistantPrompt } from "../packages/shared/src/assistant-guardrails.ts";
import {
  buildMerkleInclusionProof,
  computeMerkleRoot,
  sha256HexFromUtf8,
  verifyMerkleInclusionProof,
} from "../packages/shared/src/merkle-integrity.ts";
import { evaluateOperationalHealth } from "../packages/shared/src/ops-alerts.ts";

console.log("==================================================================");
console.log(" VOTETRACE NIGERIA | MULTI-STATE IN-MEMORY PILOT SIMULATION");
console.log(" (ZERO DATABASE WRITES | STRICT REAL DATA PROTECTION)");
console.log("==================================================================");

const partyAcronyms = { 4: "ADC", 6: "APC", 11: "LP", 14: "PDP" };

// Scenario 1 (Lagos): Combined report + blind transcription match + exact official INEC match
const lagosTally = {
  puCode: "24-08-05-001",
  accreditedVoters: 420,
  totalValidVotes: 390,
  rejectedVotes: 10,
  totalVotesCast: 400,
  partyVotes: [
    { partyId: 6, votes: 180 },
    { partyId: 11, votes: 130 },
    { partyId: 14, votes: 80 },
  ],
};
const lagosRules = evaluateVerificationRules({
  expectedPuCode: "24-08-05-001",
  registeredVoters: 650,
  tally: lagosTally,
});
assert.equal(lagosRules.length, 0);

const lagosTx = resolveTranscriptions({
  method: "COMBINED",
  expectedPuCode: "24-08-05-001",
  manualTally: lagosTally,
  transcriptions: [
    {
      ...lagosTally,
      id: "tx-lagos-1",
      transcriberUserId: "rev-1",
      round: 1,
      legibility: "LEGIBLE",
      wordsFiguresAgree: true,
    },
  ],
});
assert.equal(lagosTx.outcome, "ACCEPTED_EXACT_MATCH");

const lagosRecon = reconcilePollingUnitRecord({
  citizenTally: lagosTally,
  officialTally: lagosTally,
  partyAcronymById: partyAcronyms,
  citizenSourceBasis: "VERIFIED_DOUBLE_ENTRY",
});
assert.equal(lagosRecon.hasDiscrepancy, false);
console.log("[PASS] Scenario 1 (Lagos): Combined -> Blind Match -> Exact INEC Reconciliation");

// Scenario 2 (Kano): Photo-only 3-round tie-breaker + duplicate pHash merge + official delta
const kanoConsensus = computePollingUnitConsensus([
  {
    submissionId: "sub-kn-1",
    userId: "u-1",
    method: "PHOTO_ONLY",
    perceptualHashes: ["0011223344556677"],
    tally: {
      puCode: "19-01-01-001",
      accreditedVoters: 500,
      totalValidVotes: 450,
      rejectedVotes: 15,
      totalVotesCast: 465,
      partyVotes: [{ partyId: 6, votes: 250 }, { partyId: 14, votes: 200 }],
    },
  },
  {
    submissionId: "sub-kn-2",
    userId: "u-2",
    method: "COMBINED",
    perceptualHashes: ["ffeeddccbbaa9988"],
    tally: {
      puCode: "19-01-01-001",
      accreditedVoters: 500,
      totalValidVotes: 450,
      rejectedVotes: 15,
      totalVotesCast: 465,
      partyVotes: [{ partyId: 6, votes: 250 }, { partyId: 14, votes: 200 }],
    },
  },
  {
    submissionId: "sub-kn-3-dup",
    userId: "u-3",
    method: "PHOTO_ONLY",
    perceptualHashes: ["0011223344556677"], // Re-upload of u-1 image -> merged!
    tally: {
      puCode: "19-01-01-001",
      accreditedVoters: 500,
      totalValidVotes: 450,
      rejectedVotes: 15,
      totalVotesCast: 465,
      partyVotes: [{ partyId: 6, votes: 250 }, { partyId: 14, votes: 200 }],
    },
  },
]);
assert.equal(kanoConsensus.decision, "CORROBORATED");
assert.equal(kanoConsensus.clusters[0].independentSourceCount, 2);
assert.equal(kanoConsensus.clusters[0].mergedDuplicateCount, 1);

const kanoDisc = reconcilePollingUnitRecord({
  citizenTally: {
    accreditedVoters: 500,
    totalValidVotes: 450,
    rejectedVotes: 15,
    totalVotesCast: 465,
    partyVotes: [{ partyId: 6, votes: 250 }, { partyId: 14, votes: 200 }],
  },
  officialTally: {
    accreditedVoters: 500,
    totalValidVotes: 490,
    rejectedVotes: 15,
    totalVotesCast: 505, // exceeds accredited
    partyVotes: [{ partyId: 6, votes: 290 }, { partyId: 14, votes: 200 }],
  },
  partyAcronymById: partyAcronyms,
  citizenSourceBasis: "CORROBORATED_CONSENSUS",
});
assert.equal(kanoDisc.hasDiscrepancy, true);
assert.equal(kanoDisc.primaryCategory, "OFFICIAL_OVER_VOTING");
console.log("[PASS] Scenario 2 (Kano): pHash Duplicate Merge -> Corroborated -> Discrepancy Flagged");

// Scenario 3 (Rivers): Ward collation partial pending vs complete arithmetic mismatch
const riversPartial = reconcileCollationRollup({
  level: "WARD",
  ingestedChildCount: 1,
  expectedChildCount: 4,
  childOfficialTallies: [lagosTally],
  parentCollationTally: {
    accreditedVoters: 1600,
    totalValidVotes: 1400,
    rejectedVotes: 50,
    totalVotesCast: 1450,
    partyVotes: [{ partyId: 6, votes: 700 }, { partyId: 11, votes: 400 }, { partyId: 14, votes: 300 }],
  },
  partyAcronymById: partyAcronyms,
});
assert.equal(riversPartial.coverageStatus, "PARTIAL_COVERAGE_PENDING");
assert.equal(riversPartial.hasDiscrepancy, false);
console.log("[PASS] Scenario 3 (Rivers): Partial Ward Roll-Up Avoided False Positive");

// Scenario 4 (FCT): Assistant Rule 15 refusal + Merkle proof + Ops Health evaluation
const refusal = classifyAssistantPrompt("Who won in FCT Abuja?");
assert.equal(refusal.allowed, false);
assert.equal(refusal.refusalStatus, "REFUSED_WINNER_PROJECTION");

const leaves = ["lagos", "kano", "rivers", "fct"].map((k) =>
  sha256HexFromUtf8(`pilot-doc-${k}`)
);
const root = computeMerkleRoot(leaves);
const proof = buildMerkleInclusionProof(leaves, leaves[3]);
assert.ok(proof && verifyMerkleInclusionProof(proof) && proof.merkleRoot === root);

const ops = evaluateOperationalHealth({
  dbReachable: true,
  dbLatencyMs: 42,
  auditChainAvailable: true,
  auditChainValid: true,
  auditVerifiedRows: 120,
  submissionsTotal: 4,
  submissionsLast15m: 4,
  submissionsLast1h: 4,
  submissionsLast24h: 4,
  stuckConfirmedCount: 0,
  derivativePendingCount: 0,
  derivativeFailedCount: 0,
  documentsRestrictedOrTakenDown: 0,
  transcribePendingCount: 0,
  transcribeClaimedCount: 0,
  adjudicatePendingCount: 0,
  adjudicatePriority1Count: 0,
  expiredClaimsCount: 0,
  discrepanciesOpenCount: 1,
  discrepanciesEscalatedCount: 0,
  activeLegalHoldsCount: 0,
  latestCheckpointCode: "CHK-2027-PILOT01",
  latestCheckpointAgeMinutes: 12,
});
assert.equal(ops.overallSeverity, "NOMINAL");
console.log("[PASS] Scenario 4 (FCT): Rule 15 Refusal + RFC 6962 Merkle Proof + Ops NOMINAL");
console.log("==================================================================");
