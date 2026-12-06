/**
 * VoteTrace Nigeria - Phase 6 Pure Deterministic Reconciliation Engine.
 *
 * Strictly non-AI, zero runtime imports, erasable TypeScript syntax (executable
 * directly by Node 22+ and Next.js / TypeScript), aligned 1-to-1 with PostgreSQL
 * CHECK constraints in 0002_hardening.sql and 0006_phase6_reconciliation.sql.
 *
 * Neutrality Guarantee: Every explanation states purely numerical and documentary
 * facts. VoteTrace never alleges fraud or declares election winners.
 */

export const DB_COLLATION_LEVELS = [
  "WARD",
  "LGA",
  "STATE",
  "NATIONAL",
] as const;
export type CollationLevel = (typeof DB_COLLATION_LEVELS)[number];

export const DB_COMPARISON_LEVELS = [
  "POLLING_UNIT",
  "WARD",
  "LGA",
  "STATE",
  "NATIONAL",
] as const;
export type ComparisonLevel = (typeof DB_COMPARISON_LEVELS)[number];

export const DB_DISCREPANCY_CATEGORIES = [
  "PARTY_SCORE_DELTA",
  "SUMMARY_TOTAL_DELTA",
  "COLLATION_ARITHMETIC_MISMATCH",
  "OFFICIAL_OVER_VOTING",
  "MISSING_POLLING_UNIT_IN_COLLATION",
] as const;
export type DiscrepancyCategory = (typeof DB_DISCREPANCY_CATEGORIES)[number];

export const DB_DISCREPANCY_REVIEW_STATUSES = [
  "OPEN_FOR_REVIEW",
  "UNDER_INVESTIGATION",
  "EXPLAINED",
  "ESCALATED",
  "CLOSED",
] as const;
export type DiscrepancyReviewStatus =
  (typeof DB_DISCREPANCY_REVIEW_STATUSES)[number];

export const DISCREPANCY_CATEGORY_PRECEDENCE: readonly DiscrepancyCategory[] = [
  "OFFICIAL_OVER_VOTING",
  "PARTY_SCORE_DELTA",
  "SUMMARY_TOTAL_DELTA",
  "COLLATION_ARITHMETIC_MISMATCH",
  "MISSING_POLLING_UNIT_IN_COLLATION",
] as const;

export interface ReconciliationPartyVote {
  partyId: number;
  votes: number;
}

export interface ReconciliationTally {
  accreditedVoters: number | null;
  totalValidVotes: number | null;
  rejectedVotes: number | null;
  totalVotesCast: number | null;
  partyVotes: ReconciliationPartyVote[];
}

export interface PartyDeltaEntry {
  partyId: number;
  acronym: string;
  citizenOrChildVotes: number | null;
  officialOrParentVotes: number | null;
  /** officialOrParent - citizenOrChild (zero-vote / omitted normalized as 0) */
  delta: number;
}

export type SummaryMetricField =
  | "accreditedVoters"
  | "totalValidVotes"
  | "rejectedVotes"
  | "totalVotesCast";

export interface SummaryDeltaEntry {
  field: SummaryMetricField;
  label: string;
  citizenOrChildValue: number | null;
  officialOrParentValue: number | null;
  delta: number;
}

export interface PollingUnitReconciliationInput {
  citizenTally: ReconciliationTally;
  officialTally: ReconciliationTally;
  partyAcronymById: Record<number, string>;
  citizenSourceBasis: "CORROBORATED_CONSENSUS" | "VERIFIED_DOUBLE_ENTRY";
  hasCompetingCitizenClusters?: boolean;
}

export interface PollingUnitReconciliationResult {
  hasDiscrepancy: boolean;
  primaryCategory: DiscrepancyCategory | null;
  categories: DiscrepancyCategory[];
  maxAbsolutePartyDelta: number;
  partyDifferences: PartyDeltaEntry[];
  summaryDifferences: SummaryDeltaEntry[];
  citizenSourceBasis: "CORROBORATED_CONSENSUS" | "VERIFIED_DOUBLE_ENTRY";
  hasCompetingCitizenClusters: boolean;
  factualSummary: string;
}

export interface CollationRollupReconciliationInput {
  level: CollationLevel;
  ingestedChildCount: number;
  expectedChildCount: number;
  childOfficialTallies: ReconciliationTally[];
  parentCollationTally: ReconciliationTally;
  partyAcronymById: Record<number, string>;
  missingCorroboratedPuCodes?: string[];
}

export type RollupCoverageStatus = "PARTIAL_COVERAGE_PENDING" | "COMPLETE";

export interface CollationRollupReconciliationResult {
  hasDiscrepancy: boolean;
  coverageStatus: RollupCoverageStatus;
  ingestedChildCount: number;
  expectedChildCount: number;
  primaryCategory: DiscrepancyCategory | null;
  categories: DiscrepancyCategory[];
  maxAbsolutePartyDelta: number;
  childAggregateTally: ReconciliationTally;
  partyDifferences: PartyDeltaEntry[];
  summaryDifferences: SummaryDeltaEntry[];
  missingCorroboratedPuCodes: string[];
  factualSummary: string;
}

const SUMMARY_FIELDS: ReadonlyArray<{
  field: SummaryMetricField;
  label: string;
}> = [
  { field: "accreditedVoters", label: "Accredited Voters" },
  { field: "totalValidVotes", label: "Total Valid Votes" },
  { field: "rejectedVotes", label: "Rejected Ballots" },
  { field: "totalVotesCast", label: "Total Votes Cast" },
];

export function formatSignedDelta(delta: number): string {
  return delta > 0 ? `+${delta}` : `${delta}`;
}

export function pickPrimaryCategory(
  categories: readonly DiscrepancyCategory[]
): DiscrepancyCategory | null {
  if (categories.length === 0) return null;
  const set = new Set(categories);
  for (const cat of DISCREPANCY_CATEGORY_PRECEDENCE) {
    if (set.has(cat)) return cat;
  }
  return categories[0];
}

function buildPartyMap(
  partyVotes: readonly ReconciliationPartyVote[]
): Map<number, number> {
  const map = new Map<number, number>();
  for (const pv of partyVotes) {
    const prev = map.get(pv.partyId);
    map.set(pv.partyId, (prev ?? 0) + pv.votes);
  }
  return map;
}

function acronymFor(
  partyId: number,
  partyAcronymById: Record<number, string>
): string {
  return partyAcronymById[partyId] ?? `PARTY_${partyId}`;
}

/**
 * Reconciles a qualified citizen polling-unit tally (corroborated or blind double-entry
 * verified) against an official INEC published Form EC8A record.
 */
export function reconcilePollingUnitRecord(
  input: PollingUnitReconciliationInput
): PollingUnitReconciliationResult {
  const citizenMap = buildPartyMap(input.citizenTally.partyVotes);
  const officialMap = buildPartyMap(input.officialTally.partyVotes);
  const allPartyIds = [...new Set([...citizenMap.keys(), ...officialMap.keys()])].sort(
    (a, b) => a - b
  );

  const partyDifferences: PartyDeltaEntry[] = [];
  let maxAbsolutePartyDelta = 0;

  for (const partyId of allPartyIds) {
    const citizenRaw = citizenMap.has(partyId) ? citizenMap.get(partyId)! : null;
    const officialRaw = officialMap.has(partyId) ? officialMap.get(partyId)! : null;
    const delta = (officialRaw ?? 0) - (citizenRaw ?? 0);

    if (delta !== 0) {
      const absDelta = Math.abs(delta);
      if (absDelta > maxAbsolutePartyDelta) maxAbsolutePartyDelta = absDelta;
      partyDifferences.push({
        partyId,
        acronym: acronymFor(partyId, input.partyAcronymById),
        citizenOrChildVotes: citizenRaw,
        officialOrParentVotes: officialRaw,
        delta,
      });
    }
  }

  const summaryDifferences: SummaryDeltaEntry[] = [];
  for (const { field, label } of SUMMARY_FIELDS) {
    const cVal = input.citizenTally[field];
    const oVal = input.officialTally[field];
    if (cVal !== null && oVal !== null && cVal !== oVal) {
      summaryDifferences.push({
        field,
        label,
        citizenOrChildValue: cVal,
        officialOrParentValue: oVal,
        delta: oVal - cVal,
      });
    }
  }

  const officialOverVoting =
    input.officialTally.totalVotesCast !== null &&
    input.officialTally.accreditedVoters !== null &&
    input.officialTally.totalVotesCast > input.officialTally.accreditedVoters;

  const categories: DiscrepancyCategory[] = [];
  if (officialOverVoting) categories.push("OFFICIAL_OVER_VOTING");
  if (partyDifferences.length > 0) categories.push("PARTY_SCORE_DELTA");
  if (summaryDifferences.length > 0) categories.push("SUMMARY_TOTAL_DELTA");

  const primaryCategory = pickPrimaryCategory(categories);
  const hasDiscrepancy = categories.length > 0;
  const hasCompeting = Boolean(input.hasCompetingCitizenClusters);

  const basisLabel =
    input.citizenSourceBasis === "CORROBORATED_CONSENSUS"
      ? "corroborated citizen evidence"
      : "verified double-entry sheet transcription";

  const parts: string[] = [];
  if (!hasDiscrepancy) {
    parts.push(
      `Official INEC Form EC8A figures match ${basisLabel} across all recorded parties and summary totals.`
    );
  } else {
    if (officialOverVoting) {
      parts.push(
        `Official INEC record states Total Votes Cast (${input.officialTally.totalVotesCast}) exceeding Accredited Voters (${input.officialTally.accreditedVoters}) by ${formatSignedDelta(
          (input.officialTally.totalVotesCast ?? 0) -
            (input.officialTally.accreditedVoters ?? 0)
        )}.`
      );
    }
    if (partyDifferences.length > 0) {
      const topDeltas = [...partyDifferences]
        .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
        .slice(0, 5)
        .map(
          (d) =>
            `${d.acronym}: citizen ${d.citizenOrChildVotes ?? 0}, official ${d.officialOrParentVotes ?? 0} (${formatSignedDelta(d.delta)})`
        )
        .join("; ");
      parts.push(
        `Party score differences detected against ${basisLabel} across ${partyDifferences.length} ${
          partyDifferences.length === 1 ? "party" : "parties"
        }: ${topDeltas}.`
      );
    }
    if (summaryDifferences.length > 0) {
      const sumDesc = summaryDifferences
        .map(
          (s) =>
            `${s.label}: citizen ${s.citizenOrChildValue}, official ${s.officialOrParentValue} (${formatSignedDelta(s.delta)})`
        )
        .join("; ");
      parts.push(`Summary total differences: ${sumDesc}.`);
    }
    if (hasCompeting) {
      parts.push(
        "Note: competing citizen submission clusters exist at this polling unit and are preserved in full for human review."
      );
    }
  }

  return {
    hasDiscrepancy,
    primaryCategory,
    categories,
    maxAbsolutePartyDelta,
    partyDifferences,
    summaryDifferences,
    citizenSourceBasis: input.citizenSourceBasis,
    hasCompetingCitizenClusters: hasCompeting,
    factualSummary: parts.join(" "),
  };
}

/**
 * Completeness-aware collation roll-up check (Form EC8B / EC8C / EC8D / EC8E).
 *
 * When ingestedChildCount < expectedChildCount, returns PARTIAL_COVERAGE_PENDING
 * with zero false arithmetic mismatches unless:
 *  - Sum of ingested child units already exceeds the parent collation sheet (lower-bound violation),
 *  - The parent collation sheet itself records totalVotesCast > accreditedVoters, or
 *  - Corroborated polling units are explicitly missing from a Ward collation roll-up.
 */
export function reconcileCollationRollup(
  input: CollationRollupReconciliationInput
): CollationRollupReconciliationResult {
  const childPartyTotals = new Map<number, number>();
  let accSum = 0;
  let validSum = 0;
  let rejSum = 0;
  let castSum = 0;
  let hasAcc = false;
  let hasValid = false;
  let hasRej = false;
  let hasCast = false;

  for (const child of input.childOfficialTallies) {
    if (child.accreditedVoters !== null) {
      accSum += child.accreditedVoters;
      hasAcc = true;
    }
    if (child.totalValidVotes !== null) {
      validSum += child.totalValidVotes;
      hasValid = true;
    }
    if (child.rejectedVotes !== null) {
      rejSum += child.rejectedVotes;
      hasRej = true;
    }
    if (child.totalVotesCast !== null) {
      castSum += child.totalVotesCast;
      hasCast = true;
    }
    for (const pv of child.partyVotes) {
      childPartyTotals.set(
        pv.partyId,
        (childPartyTotals.get(pv.partyId) ?? 0) + pv.votes
      );
    }
  }

  const childAggregateTally: ReconciliationTally = {
    accreditedVoters: hasAcc ? accSum : null,
    totalValidVotes: hasValid ? validSum : null,
    rejectedVotes: hasRej ? rejSum : null,
    totalVotesCast: hasCast ? castSum : null,
    partyVotes: [...childPartyTotals.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([partyId, votes]) => ({ partyId, votes })),
  };

  const parentPartyMap = buildPartyMap(input.parentCollationTally.partyVotes);
  const allPartyIds = [
    ...new Set([...childPartyTotals.keys(), ...parentPartyMap.keys()]),
  ].sort((a, b) => a - b);

  const isComplete =
    input.expectedChildCount > 0 &&
    input.ingestedChildCount >= input.expectedChildCount;
  const coverageStatus: RollupCoverageStatus = isComplete
    ? "COMPLETE"
    : "PARTIAL_COVERAGE_PENDING";

  const partyDifferences: PartyDeltaEntry[] = [];
  let maxAbsolutePartyDelta = 0;

  for (const partyId of allPartyIds) {
    const childRaw = childPartyTotals.has(partyId)
      ? childPartyTotals.get(partyId)!
      : null;
    const parentRaw = parentPartyMap.has(partyId)
      ? parentPartyMap.get(partyId)!
      : null;
    const childNum = childRaw ?? 0;
    const parentNum = parentRaw ?? 0;
    const delta = parentNum - childNum;

    // On partial coverage, only flag mathematically impossible lower-bound violations (childSum > parent)
    const shouldFlag = isComplete ? delta !== 0 : childNum > parentNum;
    if (shouldFlag) {
      const absDelta = Math.abs(delta);
      if (absDelta > maxAbsolutePartyDelta) maxAbsolutePartyDelta = absDelta;
      partyDifferences.push({
        partyId,
        acronym: acronymFor(partyId, input.partyAcronymById),
        citizenOrChildVotes: childRaw,
        officialOrParentVotes: parentRaw,
        delta,
      });
    }
  }

  const summaryDifferences: SummaryDeltaEntry[] = [];
  for (const { field, label } of SUMMARY_FIELDS) {
    const childVal = childAggregateTally[field];
    const parentVal = input.parentCollationTally[field];
    if (childVal !== null && parentVal !== null) {
      const shouldFlag = isComplete
        ? childVal !== parentVal
        : childVal > parentVal;
      if (shouldFlag) {
        summaryDifferences.push({
          field,
          label,
          citizenOrChildValue: childVal,
          officialOrParentValue: parentVal,
          delta: parentVal - childVal,
        });
      }
    }
  }

  const officialOverVoting =
    input.parentCollationTally.totalVotesCast !== null &&
    input.parentCollationTally.accreditedVoters !== null &&
    input.parentCollationTally.totalVotesCast >
      input.parentCollationTally.accreditedVoters;

  const missingPuCodes = (input.missingCorroboratedPuCodes ?? []).filter(Boolean);

  const categories: DiscrepancyCategory[] = [];
  if (officialOverVoting) categories.push("OFFICIAL_OVER_VOTING");
  if (partyDifferences.length > 0 || summaryDifferences.length > 0) {
    categories.push("COLLATION_ARITHMETIC_MISMATCH");
  }
  if (missingPuCodes.length > 0) {
    categories.push("MISSING_POLLING_UNIT_IN_COLLATION");
  }

  const primaryCategory = pickPrimaryCategory(categories);
  const hasDiscrepancy = categories.length > 0;

  const parts: string[] = [];
  if (!hasDiscrepancy) {
    if (!isComplete) {
      parts.push(
        `${input.level} collation roll-up is pending full child coverage (${input.ingestedChildCount} of ${input.expectedChildCount} constituent records ingested). No lower-bound arithmetic violation detected.`
      );
    } else {
      parts.push(
        `${input.level} collation sheet matches the sum of all ${input.ingestedChildCount} constituent official records across all parties and summary totals.`
      );
    }
  } else {
    if (officialOverVoting) {
      parts.push(
        `Official ${input.level} collation sheet states Total Votes Cast (${input.parentCollationTally.totalVotesCast}) exceeding Accredited Voters (${input.parentCollationTally.accreditedVoters}).`
      );
    }
    if (partyDifferences.length > 0 || summaryDifferences.length > 0) {
      const modeLabel = isComplete
        ? `all ${input.ingestedChildCount} constituent official records`
        : `${input.ingestedChildCount} of ${input.expectedChildCount} ingested constituent records (lower-bound exceeded)`;
      const partyDesc = [...partyDifferences]
        .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
        .slice(0, 5)
        .map(
          (d) =>
            `${d.acronym}: child sum ${d.citizenOrChildVotes ?? 0}, collation sheet ${d.officialOrParentVotes ?? 0} (${formatSignedDelta(d.delta)})`
        )
        .join("; ");
      const sumDesc = summaryDifferences
        .map(
          (s) =>
            `${s.label}: child sum ${s.citizenOrChildValue}, collation sheet ${s.officialOrParentValue} (${formatSignedDelta(s.delta)})`
        )
        .join("; ");
      parts.push(
        `${input.level} collation arithmetic difference detected against ${modeLabel}.${
          partyDesc ? ` Party deltas: ${partyDesc}.` : ""
        }${sumDesc ? ` Summary deltas: ${sumDesc}.` : ""}`
      );
    }
    if (missingPuCodes.length > 0) {
      const sample = missingPuCodes.slice(0, 5).join(", ");
      parts.push(
        `${missingPuCodes.length} polling ${
          missingPuCodes.length === 1 ? "unit has" : "units have"
        } qualified citizen evidence without a corresponding official record in this ${input.level} roll-up: ${sample}${
          missingPuCodes.length > 5 ? " (and more)" : ""
        }.`
      );
    }
  }

  return {
    hasDiscrepancy,
    coverageStatus,
    ingestedChildCount: input.ingestedChildCount,
    expectedChildCount: input.expectedChildCount,
    primaryCategory,
    categories,
    maxAbsolutePartyDelta,
    childAggregateTally,
    partyDifferences,
    summaryDifferences,
    missingCorroboratedPuCodes: missingPuCodes,
    factualSummary: parts.join(" "),
  };
}
