/**
 * VoteTrace Nigeria - Phase 4 Deterministic Verification Rules (R1-R10),
 * Blind Double-Entry Transcription Resolver, and Independence-Weighted Consensus.
 *
 * Strictly non-AI, pure functions, aligned 1-to-1 with PostgreSQL CHECK & ENUM constraints.
 */

export const DB_SUBMISSION_STATUSES = [
  "DRAFT",
  "CONFIRMED_RECEIVED",
  "AWAITING_TRANSCRIPTION",
  "PROCESSING_AI",
  "VERIFIED",
  "FLAGGED_FOR_REVIEW",
] as const;
export type DbSubmissionStatus = (typeof DB_SUBMISSION_STATUSES)[number];

export const DB_MANUAL_COMPARISON_STATUSES = [
  "NOT_APPLICABLE",
  "PENDING_AI",
  "EXACT_MATCH",
  "PARTIAL_MATCH",
  "NUMERICAL_DISCREPANCY",
  "DOCUMENT_UNREADABLE",
  "POLLING_UNIT_MISMATCH",
  "HUMAN_REVIEW_REQUIRED",
] as const;
export type ManualSheetComparisonStatus =
  (typeof DB_MANUAL_COMPARISON_STATUSES)[number];

export const DB_VERIFICATION_DECISIONS = [
  "APPROVED",
  "REJECTED",
  "FURTHER_EVIDENCE_REQUESTED",
  "CORROBORATED",
  "CONFLICTING",
] as const;
export type VerificationDecision = (typeof DB_VERIFICATION_DECISIONS)[number];

export const DB_REVIEWER_ROLES = [
  "INDEPENDENT_REVIEWER",
  "AUDITOR",
  "ADMIN",
] as const;
export type ReviewerRole = (typeof DB_REVIEWER_ROLES)[number];

export type ReviewTaskType = "TRANSCRIBE" | "ADJUDICATE";

export type TranscriptionLegibility =
  | "LEGIBLE"
  | "PARTIALLY_LEGIBLE"
  | "ILLEGIBLE"
  | "NOT_A_RESULT_SHEET";

export interface TallyVector {
  puCode: string | null;
  accreditedVoters: number | null;
  totalValidVotes: number | null;
  rejectedVotes: number | null;
  totalVotesCast: number | null;
  partyVotes: Array<{ partyId: number; votes: number; wordsDisagree?: boolean }>;
}

export interface BlindTranscriptionRecord extends TallyVector {
  id: string;
  transcriberUserId: string;
  round: number;
  legibility: TranscriptionLegibility;
  wordsFiguresAgree: boolean;
  observedFormCode?: string | null;
}

export interface RuleFlag {
  ruleId: "R1" | "R2" | "R3" | "R4" | "R5" | "R7" | "R8" | "R9" | "R10";
  priority: 1 | 2 | 3;
  code: string;
  message: string;
}

export interface AcceptedSheetReading {
  readingMethod: "HUMAN_DOUBLE_ENTRY" | "AI_OCR";
  puCode: string | null;
  accreditedVoters: number | null;
  totalValidVotes: number | null;
  rejectedVotes: number | null;
  totalVotesCast: number | null;
  partyVotes: Array<{ partyId: number; votes: number }>;
  agreementRatio: number;
}

export interface TranscriptionResolutionResult {
  outcome:
    | "AWAITING_MORE_TRANSCRIPTIONS"
    | "ACCEPTED_EXACT_MATCH"
    | "ACCEPTED_NUMERICAL_DISCREPANCY"
    | "ACCEPTED_PHOTO_ONLY"
    | "NEEDS_ADJUDICATION"
    | "DOCUMENT_UNREADABLE"
    | "NOT_APPLICABLE";
  manualComparisonStatus: ManualSheetComparisonStatus;
  submissionStatus: DbSubmissionStatus;
  acceptedReading: AcceptedSheetReading | null;
  needsAdditionalTranscription: boolean;
  adjudicationPriority: 1 | 2 | 3 | null;
  adjudicationReason: string | null;
  comparisonDiff: Array<{
    field: string;
    manualValue: number | string | null;
    sheetValue: number | string | null;
  }>;
}

export interface ConsensusSubmissionInput {
  submissionId: string;
  userId: string;
  method: "MANUAL_ONLY" | "PHOTO_ONLY" | "COMBINED";
  perceptualHashes: string[];
  tally: TallyVector | null;
}

export interface ConsensusCluster {
  clusterId: string;
  signature: string;
  submissionIds: string[];
  independentSourceCount: number;
  mergedDuplicateCount: number;
  partyVotes: Array<{ partyId: number; votes: number }>;
}

export interface ConsensusResult {
  decision: "CORROBORATED" | "CONFLICTING" | null;
  puState:
    | "NO_SUBMISSIONS"
    | "SUBMISSION_RECEIVED"
    | "UNDER_VERIFICATION"
    | "CORROBORATED_EVIDENCE"
    | "CONFLICTING_SUBMISSIONS";
  leadingClusterId: string | null;
  independenceScore: number;
  clusters: ConsensusCluster[];
  notes: string;
}

/**
 * Computes bit-level Hamming distance between two 16-char (64-bit) hex perceptual hashes.
 */
export function hammingDistanceHex(hashA: string, hashB: string): number {
  const a = (hashA || "").trim().toLowerCase();
  const b = (hashB || "").trim().toLowerCase();
  if (a.length !== 16 || b.length !== 16) return 64;
  if (!/^[0-9a-f]{16}$/.test(a) || !/^[0-9a-f]{16}$/.test(b)) return 64;

  let dist = 0;
  for (let i = 0; i < 16; i += 4) {
    let x = parseInt(a.slice(i, i + 4), 16) ^ parseInt(b.slice(i, i + 4), 16);
    while (x !== 0) {
      dist += x & 1;
      x >>>= 1;
    }
  }
  return dist;
}

export const PHASH_DUPLICATE_THRESHOLD = 6;

function normalizeCode(code: string | null | undefined): string {
  return (code ?? "").replace(/[\/\.\s_]+/g, "-").trim().toUpperCase();
}

export function canonicalPartyVoteSignature(
  partyVotes: Array<{ partyId: number; votes: number }>
): string {
  return [...partyVotes]
    .sort((a, b) => a.partyId - b.partyId)
    .map((p) => `${p.partyId}:${p.votes}`)
    .join("|");
}

export function talliesAgreeExactly(a: TallyVector, b: TallyVector): boolean {
  if (a.puCode && b.puCode && normalizeCode(a.puCode) !== normalizeCode(b.puCode)) {
    return false;
  }
  if (a.accreditedVoters !== b.accreditedVoters) return false;
  if (a.totalValidVotes !== b.totalValidVotes) return false;
  if (a.rejectedVotes !== b.rejectedVotes) return false;
  if (a.totalVotesCast !== b.totalVotesCast) return false;
  return (
    canonicalPartyVoteSignature(a.partyVotes) ===
    canonicalPartyVoteSignature(b.partyVotes)
  );
}

export function computeTallyDiff(
  manual: TallyVector,
  sheet: TallyVector
): Array<{ field: string; manualValue: number | string | null; sheetValue: number | string | null }> {
  const diffs: Array<{
    field: string;
    manualValue: number | string | null;
    sheetValue: number | string | null;
  }> = [];

  if (
    manual.puCode &&
    sheet.puCode &&
    normalizeCode(manual.puCode) !== normalizeCode(sheet.puCode)
  ) {
    diffs.push({
      field: "puCode",
      manualValue: normalizeCode(manual.puCode),
      sheetValue: normalizeCode(sheet.puCode),
    });
  }

  for (const field of [
    "accreditedVoters",
    "totalValidVotes",
    "rejectedVotes",
    "totalVotesCast",
  ] as const) {
    if (manual[field] !== sheet[field]) {
      diffs.push({
        field,
        manualValue: manual[field],
        sheetValue: sheet[field],
      });
    }
  }

  const mMap = new Map(manual.partyVotes.map((p) => [p.partyId, p.votes]));
  const sMap = new Map(sheet.partyVotes.map((p) => [p.partyId, p.votes]));
  const allIds = new Set([...mMap.keys(), ...sMap.keys()]);
  for (const pid of [...allIds].sort((x, y) => x - y)) {
    const mv = mMap.get(pid) ?? null;
    const sv = sMap.get(pid) ?? null;
    if (mv !== sv) {
      diffs.push({ field: `party:${pid}`, manualValue: mv, sheetValue: sv });
    }
  }

  return diffs;
}

/**
 * Rules Engine (R1-R10): Deterministic, non-destructive flags.
 */
export function evaluateVerificationRules(input: {
  expectedPuCode: string;
  registeredVoters?: number | null;
  tally: TallyVector | null;
  observedPuCode?: string | null;
  samePuDuplicateDetected?: boolean;
  crossPuDuplicateDetected?: boolean;
  submittedBeforePollsClose?: boolean;
  userDistinctPusLastHour?: number;
  maxPusPerUserPerHour?: number;
}): RuleFlag[] {
  const flags: RuleFlag[] = [];
  const t = input.tally;

  if (t) {
    const partySum = t.partyVotes.reduce((acc, p) => acc + p.votes, 0);

    // R1: Sum of party votes vs total valid votes
    if (t.totalValidVotes !== null && partySum !== t.totalValidVotes) {
      flags.push({
        ruleId: "R1",
        priority: 3,
        code: "PARTY_SUM_MISMATCH",
        message: `Sum of party votes (${partySum}) differs from stated total valid votes (${t.totalValidVotes}).`,
      });
    }

    // R2: Valid + rejected vs total votes cast
    if (
      t.totalValidVotes !== null &&
      t.rejectedVotes !== null &&
      t.totalVotesCast !== null &&
      t.totalValidVotes + t.rejectedVotes !== t.totalVotesCast
    ) {
      flags.push({
        ruleId: "R2",
        priority: 3,
        code: "TOTAL_CAST_MISMATCH",
        message: `Valid (${t.totalValidVotes}) + rejected (${t.rejectedVotes}) differs from total votes cast (${t.totalVotesCast}).`,
      });
    }

    // R3: Over-voting (total votes cast > accredited voters)
    if (
      t.totalVotesCast !== null &&
      t.accreditedVoters !== null &&
      t.totalVotesCast > t.accreditedVoters
    ) {
      flags.push({
        ruleId: "R3",
        priority: 1,
        code: "OVER_VOTING",
        message: `Total votes cast (${t.totalVotesCast}) exceeds accredited voters (${t.accreditedVoters}).`,
      });
    }

    // R4: Accredited voters > registered voters (only when registeredVoters > 0 is known)
    if (
      input.registeredVoters &&
      input.registeredVoters > 0 &&
      t.accreditedVoters !== null &&
      t.accreditedVoters > input.registeredVoters
    ) {
      flags.push({
        ruleId: "R4",
        priority: 1,
        code: "EXCEEDS_REGISTERED_VOTERS",
        message: `Accredited voters (${t.accreditedVoters}) exceeds registered voters (${input.registeredVoters}).`,
      });
    }
  }

  // R5: Observed PU code differs from reported PU
  if (
    input.observedPuCode &&
    normalizeCode(input.observedPuCode) !== normalizeCode(input.expectedPuCode)
  ) {
    flags.push({
      ruleId: "R5",
      priority: 1,
      code: "POLLING_UNIT_MISMATCH",
      message: `Sheet PU code (${normalizeCode(input.observedPuCode)}) differs from reported PU (${normalizeCode(input.expectedPuCode)}).`,
    });
  }

  // R7: Same-PU duplicate photo (note for consensus independence)
  if (input.samePuDuplicateDetected) {
    flags.push({
      ruleId: "R7",
      priority: 3,
      code: "SAME_PU_DUPLICATE_IMAGE",
      message:
        "Near-identical result sheet image detected at the same polling unit; counted as a single independent source.",
    });
  }

  // R8: Cross-PU duplicate photo
  if (input.crossPuDuplicateDetected) {
    flags.push({
      ruleId: "R8",
      priority: 1,
      code: "CROSS_PU_DUPLICATE_IMAGE",
      message:
        "Near-identical image was previously uploaded for a different polling unit.",
    });
  }

  // R9: Submitted before polls close
  if (input.submittedBeforePollsClose) {
    flags.push({
      ruleId: "R9",
      priority: 2,
      code: "PRE_POLLS_CLOSE_SUBMISSION",
      message:
        "Report received before scheduled polls close time on election day.",
    });
  }

  // R10: Account velocity across distinct polling units
  const maxPus = input.maxPusPerUserPerHour ?? 5;
  if (
    typeof input.userDistinctPusLastHour === "number" &&
    input.userDistinctPusLastHour > maxPus
  ) {
    flags.push({
      ruleId: "R10",
      priority: 2,
      code: "HIGH_USER_PU_VELOCITY",
      message: `Account submitted reports for ${input.userDistinctPusLastHour} distinct polling units within one hour.`,
    });
  }

  return flags;
}

/**
 * Blind Double-Entry Transcription Resolution Matrix (Section 7.1).
 */
export function resolveTranscriptions(input: {
  method: "MANUAL_ONLY" | "PHOTO_ONLY" | "COMBINED";
  expectedPuCode: string;
  manualTally: TallyVector | null;
  transcriptions: BlindTranscriptionRecord[];
}): TranscriptionResolutionResult {
  if (input.method === "MANUAL_ONLY") {
    return {
      outcome: "NOT_APPLICABLE",
      manualComparisonStatus: "NOT_APPLICABLE",
      submissionStatus: "CONFIRMED_RECEIVED",
      acceptedReading: null,
      needsAdditionalTranscription: false,
      adjudicationPriority: null,
      adjudicationReason: null,
      comparisonDiff: [],
    };
  }

  const tx = input.transcriptions;
  const illegibleCount = tx.filter(
    (t) => t.legibility === "ILLEGIBLE" || t.legibility === "NOT_A_RESULT_SHEET"
  ).length;

  if (illegibleCount >= 2) {
    return {
      outcome: "DOCUMENT_UNREADABLE",
      manualComparisonStatus: "DOCUMENT_UNREADABLE",
      submissionStatus: "FLAGGED_FOR_REVIEW",
      acceptedReading: null,
      needsAdditionalTranscription: false,
      adjudicationPriority: 3,
      adjudicationReason: "Two independent transcribers marked the image illegible or not a result sheet.",
      comparisonDiff: [],
    };
  }

  const anyWordsDisagree = tx.some(
    (t) =>
      !t.wordsFiguresAgree ||
      t.partyVotes.some((p) => Boolean(p.wordsDisagree))
  );

  const legibleTx = tx.filter(
    (t) => t.legibility === "LEGIBLE" || t.legibility === "PARTIALLY_LEGIBLE"
  );

  const toAccepted = (t: TallyVector, ratio: number): AcceptedSheetReading => ({
    readingMethod: "HUMAN_DOUBLE_ENTRY",
    puCode: t.puCode,
    accreditedVoters: t.accreditedVoters,
    totalValidVotes: t.totalValidVotes,
    rejectedVotes: t.rejectedVotes,
    totalVotesCast: t.totalVotesCast,
    partyVotes: t.partyVotes.map((p) => ({ partyId: p.partyId, votes: p.votes })),
    agreementRatio: ratio,
  });

  // COMBINED: citizen manual entry counts as Entry 1
  if (input.method === "COMBINED" && input.manualTally) {
    if (legibleTx.length === 0) {
      return {
        outcome: "AWAITING_MORE_TRANSCRIPTIONS",
        manualComparisonStatus: "PENDING_AI",
        submissionStatus: "AWAITING_TRANSCRIPTION",
        acceptedReading: null,
        needsAdditionalTranscription: true,
        adjudicationPriority: null,
        adjudicationReason: null,
        comparisonDiff: [],
      };
    }

    const t1 = legibleTx[0];
    if (talliesAgreeExactly(input.manualTally, t1)) {
      const puMismatch =
        t1.puCode &&
        normalizeCode(t1.puCode) !== normalizeCode(input.expectedPuCode);
      return {
        outcome: "ACCEPTED_EXACT_MATCH",
        manualComparisonStatus: puMismatch
          ? "POLLING_UNIT_MISMATCH"
          : anyWordsDisagree
          ? "HUMAN_REVIEW_REQUIRED"
          : "EXACT_MATCH",
        submissionStatus:
          puMismatch || anyWordsDisagree ? "FLAGGED_FOR_REVIEW" : "VERIFIED",
        acceptedReading: toAccepted(t1, 1.0),
        needsAdditionalTranscription: false,
        adjudicationPriority: puMismatch ? 1 : anyWordsDisagree ? 2 : null,
        adjudicationReason: puMismatch
          ? "Sheet PU code differs from reported polling unit."
          : anyWordsDisagree
          ? "Transcriber flagged disagreement between words and figures on the sheet."
          : null,
        comparisonDiff: [],
      };
    }

    // Citizen and T1 disagreed -> need T2
    if (legibleTx.length < 2) {
      return {
        outcome: "AWAITING_MORE_TRANSCRIPTIONS",
        manualComparisonStatus: "PENDING_AI",
        submissionStatus: "AWAITING_TRANSCRIPTION",
        acceptedReading: null,
        needsAdditionalTranscription: true,
        adjudicationPriority: null,
        adjudicationReason: null,
        comparisonDiff: computeTallyDiff(input.manualTally, t1),
      };
    }

    const t2 = legibleTx[1];
    if (talliesAgreeExactly(t2, input.manualTally)) {
      return {
        outcome: "ACCEPTED_EXACT_MATCH",
        manualComparisonStatus: anyWordsDisagree
          ? "HUMAN_REVIEW_REQUIRED"
          : "EXACT_MATCH",
        submissionStatus: anyWordsDisagree ? "FLAGGED_FOR_REVIEW" : "VERIFIED",
        acceptedReading: toAccepted(t2, 0.67),
        needsAdditionalTranscription: false,
        adjudicationPriority: anyWordsDisagree ? 2 : null,
        adjudicationReason: anyWordsDisagree
          ? "Transcriber flagged disagreement between words and figures on the sheet."
          : null,
        comparisonDiff: [],
      };
    }

    if (talliesAgreeExactly(t2, t1)) {
      return {
        outcome: "ACCEPTED_NUMERICAL_DISCREPANCY",
        manualComparisonStatus: "NUMERICAL_DISCREPANCY",
        submissionStatus: "FLAGGED_FOR_REVIEW",
        acceptedReading: toAccepted(t1, 1.0),
        needsAdditionalTranscription: false,
        adjudicationPriority: 2,
        adjudicationReason:
          "Two independent transcribers agreed on sheet figures that differ from the citizen manual entry.",
        comparisonDiff: computeTallyDiff(input.manualTally, t1),
      };
    }

    // All three differ -> priority 1 adjudication
    return {
      outcome: "NEEDS_ADJUDICATION",
      manualComparisonStatus: "HUMAN_REVIEW_REQUIRED",
      submissionStatus: "FLAGGED_FOR_REVIEW",
      acceptedReading: null,
      needsAdditionalTranscription: false,
      adjudicationPriority: 1,
      adjudicationReason:
        "Citizen entry and two blind transcriptions all differ; requires adjudication.",
      comparisonDiff: computeTallyDiff(input.manualTally, t1),
    };
  }

  // PHOTO_ONLY: needs 2 agreeing transcriptions (or 2 of 3)
  if (legibleTx.length < 2) {
    return {
      outcome: "AWAITING_MORE_TRANSCRIPTIONS",
      manualComparisonStatus: "PENDING_AI",
      submissionStatus: "AWAITING_TRANSCRIPTION",
      acceptedReading: null,
      needsAdditionalTranscription: true,
      adjudicationPriority: null,
      adjudicationReason: null,
      comparisonDiff: [],
    };
  }

  // Check for any pair matching among up to 3 transcriptions
  for (let i = 0; i < legibleTx.length; i++) {
    for (let j = i + 1; j < legibleTx.length; j++) {
      if (talliesAgreeExactly(legibleTx[i], legibleTx[j])) {
        const agreed = legibleTx[i];
        const puMismatch =
          agreed.puCode &&
          normalizeCode(agreed.puCode) !== normalizeCode(input.expectedPuCode);
        return {
          outcome: "ACCEPTED_PHOTO_ONLY",
          manualComparisonStatus: puMismatch
            ? "POLLING_UNIT_MISMATCH"
            : anyWordsDisagree
            ? "HUMAN_REVIEW_REQUIRED"
            : "EXACT_MATCH",
          submissionStatus:
            puMismatch || anyWordsDisagree ? "FLAGGED_FOR_REVIEW" : "VERIFIED",
          acceptedReading: toAccepted(agreed, legibleTx.length === 2 ? 1.0 : 0.67),
          needsAdditionalTranscription: false,
          adjudicationPriority: puMismatch ? 1 : anyWordsDisagree ? 2 : null,
          adjudicationReason: puMismatch
            ? "Sheet PU code differs from reported polling unit."
            : anyWordsDisagree
            ? "Transcriber flagged disagreement between words and figures on the sheet."
            : null,
          comparisonDiff: [],
        };
      }
    }
  }

  // First 2 disagreed -> ask for 3rd tie-breaker transcription
  if (legibleTx.length < 3) {
    return {
      outcome: "AWAITING_MORE_TRANSCRIPTIONS",
      manualComparisonStatus: "PENDING_AI",
      submissionStatus: "AWAITING_TRANSCRIPTION",
      acceptedReading: null,
      needsAdditionalTranscription: true,
      adjudicationPriority: null,
      adjudicationReason: null,
      comparisonDiff: [],
    };
  }

  // 3 transcriptions and no two agree -> priority 1 adjudication
  return {
    outcome: "NEEDS_ADJUDICATION",
    manualComparisonStatus: "HUMAN_REVIEW_REQUIRED",
    submissionStatus: "FLAGGED_FOR_REVIEW",
    acceptedReading: null,
    needsAdditionalTranscription: false,
    adjudicationPriority: 1,
    adjudicationReason:
      "Three blind transcriptions of this photograph disagree; requires adjudication.",
    comparisonDiff: [],
  };
}

/**
 * Independence-Weighted Consensus Engine (Section 7.3).
 * Never deletes or hides minority clusters.
 */
export function computePollingUnitConsensus(
  submissions: ConsensusSubmissionInput[]
): ConsensusResult {
  const valid = submissions.filter(
    (s) => s.tally && s.tally.partyVotes.length > 0
  );

  if (valid.length === 0) {
    return {
      decision: null,
      puState: submissions.length > 0 ? "SUBMISSION_RECEIVED" : "NO_SUBMISSIONS",
      leadingClusterId: null,
      independenceScore: 0,
      clusters: [],
      notes: "No structured vote tallies available for consensus yet.",
    };
  }

  // Group identical party-vote vectors into clusters
  const grouped = new Map<string, ConsensusSubmissionInput[]>();
  for (const s of valid) {
    const sig = canonicalPartyVoteSignature(s.tally!.partyVotes);
    const list = grouped.get(sig) ?? [];
    list.push(s);
    grouped.set(sig, list);
  }

  const clusters: ConsensusCluster[] = [];
  let clusterIdx = 0;

  for (const [signature, items] of grouped.entries()) {
    clusterIdx += 1;
    // Count independent sources: distinct users, merging near-duplicate images (R7)
    const distinctUsers = new Map<string, ConsensusSubmissionInput>();
    for (const item of items) {
      if (!distinctUsers.has(item.userId)) {
        distinctUsers.set(item.userId, item);
      }
    }

    const userEntries = [...distinctUsers.values()];
    const acceptedReps: ConsensusSubmissionInput[] = [];
    let mergedDuplicates = 0;

    for (const entry of userEntries) {
      const isDupOfExisting = acceptedReps.some((rep) =>
        entry.perceptualHashes.some((h1) =>
          rep.perceptualHashes.some(
            (h2) => hammingDistanceHex(h1, h2) <= PHASH_DUPLICATE_THRESHOLD
          )
        )
      );
      if (isDupOfExisting) {
        mergedDuplicates += 1;
      } else {
        acceptedReps.push(entry);
      }
    }

    clusters.push({
      clusterId: `cluster-${clusterIdx}`,
      signature,
      submissionIds: items.map((i) => i.submissionId),
      independentSourceCount: acceptedReps.length,
      mergedDuplicateCount: mergedDuplicates,
      partyVotes: items[0].tally!.partyVotes.map((p) => ({
        partyId: p.partyId,
        votes: p.votes,
      })),
    });
  }

  clusters.sort(
    (a, b) =>
      b.independentSourceCount - a.independentSourceCount ||
      b.submissionIds.length - a.submissionIds.length
  );

  const qualifying = clusters.filter((c) => c.independentSourceCount >= 2);
  const leading = clusters[0];
  const totalIndependent = clusters.reduce(
    (sum, c) => sum + c.independentSourceCount,
    0
  );
  const independenceScore =
    totalIndependent > 0
      ? Number((leading.independentSourceCount / totalIndependent).toFixed(3))
      : 0;

  if (qualifying.length >= 2) {
    return {
      decision: "CONFLICTING",
      puState: "CONFLICTING_SUBMISSIONS",
      leadingClusterId: leading.clusterId,
      independenceScore,
      clusters,
      notes: `${qualifying.length} distinct tally clusters each have 2 or more independent sources.`,
    };
  }

  if (qualifying.length === 1) {
    return {
      decision: "CORROBORATED",
      puState: "CORROBORATED_EVIDENCE",
      leadingClusterId: qualifying[0].clusterId,
      independenceScore,
      clusters,
      notes: `Corroborated by ${qualifying[0].independentSourceCount} independent citizen sources.`,
    };
  }

  return {
    decision: null,
    puState: clusters.length > 1 ? "UNDER_VERIFICATION" : "SUBMISSION_RECEIVED",
    leadingClusterId: leading.clusterId,
    independenceScore,
    clusters,
    notes:
      clusters.length > 1
        ? "Multiple uncorroborated single-source tallies received; awaiting corroboration or review."
        : "Single independent source received; awaiting corroboration.",
  };
}
