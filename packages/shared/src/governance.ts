import { sha256HexFromUtf8 } from "./merkle-integrity.ts";

export const PARTNER_ORG_TYPES = [
  "INTL_OBSERVER_MISSION",
  "DOMESTIC_CSO",
  "POLITICAL_PARTY",
  "ACCREDITED_MEDIA",
  "ACADEMIC_RESEARCH",
] as const;
export type PartnerOrgType = (typeof PARTNER_ORG_TYPES)[number];

export const PARTNER_ORG_TYPE_LABELS: Record<PartnerOrgType, string> = {
  INTL_OBSERVER_MISSION: "International Observer Mission",
  DOMESTIC_CSO: "Domestic Civic Organization (CSO)",
  POLITICAL_PARTY: "Registered Political Party",
  ACCREDITED_MEDIA: "Accredited Media Organization",
  ACADEMIC_RESEARCH: "Academic & Election Research",
};

export const PARTNER_ORG_STATUSES = [
  "PENDING_REVIEW",
  "ACCREDITED",
  "SUSPENDED",
  "REVOKED",
] as const;
export type PartnerOrgStatus = (typeof PARTNER_ORG_STATUSES)[number];

export const PARTNER_MEMBER_ROLES = [
  "ORG_ADMIN",
  "OBSERVER_ANALYST",
  "FIELD_COORDINATOR",
  "READ_ONLY_DELEGATE",
] as const;
export type PartnerMemberRole = (typeof PARTNER_MEMBER_ROLES)[number];

export const PARTNER_API_SCOPES = [
  "read:coverage",
  "read:results",
  "read:discrepancies",
  "read:evidence_bundles",
  "read:integrity_checkpoints",
  "export:bulk",
] as const;
export type PartnerApiScope = (typeof PARTNER_API_SCOPES)[number];

export const REVIEWER_APP_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "REVOKED",
] as const;
export type ReviewerAppStatus = (typeof REVIEWER_APP_STATUSES)[number];

export const REPORT_VISIBILITIES = [
  "ORG_ONLY",
  "TOKEN_LINK",
  "PUBLIC",
] as const;
export type ReportVisibility = (typeof REPORT_VISIBILITIES)[number];

export const REPORT_SCOPE_LEVELS = [
  "NATIONAL",
  "ZONE",
  "STATE",
  "LGA",
  "CONSTITUENCY",
  "POLLING_UNIT",
] as const;
export type ReportScopeLevel = (typeof REPORT_SCOPE_LEVELS)[number];

export const NON_PARTISAN_ATTESTATION_VERSION = "2027.1-non-partisan";

export const NON_PARTISAN_ATTESTATION_TEXT =
  "I affirm that I am not a candidate, party agent, or active officer of any political party for the 2027 Nigerian General Elections, and I will transcribe and adjudicate Form EC8A polling-unit records neutrally and solely from the visible evidence.";

const PARTNER_API_KEY_REGEX = /^vtn_live_[a-z0-9]{8}_[A-Za-z0-9_-]{32,64}$/;

export function isValidPartnerApiKeyFormat(key: string): boolean {
  return PARTNER_API_KEY_REGEX.test(key.trim());
}

export function sanitizeScopes(
  requested: string[],
  allowed: readonly string[] = PARTNER_API_SCOPES
): PartnerApiScope[] {
  const allowedSet = new Set(allowed);
  const validSet = new Set<string>(PARTNER_API_SCOPES);
  const out: PartnerApiScope[] = [];
  for (const item of requested) {
    const clean = item.trim();
    if (validSet.has(clean) && allowedSet.has(clean) && !out.includes(clean as PartnerApiScope)) {
      out.push(clean as PartnerApiScope);
    }
  }
  return out;
}

export interface ReviewerEligibilityInput {
  currentRole: string;
  activeOrgTypes: PartnerOrgType[];
  nonPartisanAttestation: boolean;
}

export interface ReviewerEligibilityResult {
  eligible: boolean;
  blockingReason: string | null;
}

/**
 * Enforces the hard conflict-of-interest firewall: active POLITICAL_PARTY
 * delegates can never be accredited as INDEPENDENT_REVIEWER or AUDITOR.
 */
export function evaluateReviewerEligibility(
  input: ReviewerEligibilityInput
): ReviewerEligibilityResult {
  if (!input.nonPartisanAttestation) {
    return {
      eligible: false,
      blockingReason:
        "Signed non-partisanship attestation is required before reviewer accreditation.",
    };
  }
  if (input.activeOrgTypes.includes("POLITICAL_PARTY")) {
    return {
      eligible: false,
      blockingReason:
        "Conflict of interest: active delegates of a Political Party organization cannot hold Independent Reviewer or Auditor adjudication privileges.",
    };
  }
  if (input.currentRole === "ADMIN") {
    return {
      eligible: false,
      blockingReason: "Account already holds platform ADMIN privileges.",
    };
  }
  return { eligible: true, blockingReason: null };
}

/**
 * Deterministic canonical JSON serializer (recursively sorts object keys)
 * so server and browser SHA-256 report verifications match byte-for-byte.
 */
export function canonicalizeJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalizeJson(item)).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${canonicalizeJson(obj[k])}`)
    .join(",")}}`;
}

export function computeReportSnapshotSha256(payload: unknown): string {
  return sha256HexFromUtf8(canonicalizeJson(payload));
}

export function verifyReportSnapshot(
  payload: unknown,
  expectedSha256: string
): boolean {
  if (!/^[a-f0-9]{64}$/i.test(expectedSha256.trim())) {
    return false;
  }
  return (
    computeReportSnapshotSha256(payload).toLowerCase() ===
    expectedSha256.trim().toLowerCase()
  );
}

/**
 * Escapes RFC 4180 CSV cells and neutralizes spreadsheet formula injection
 * (=, +, -, @, tab, CR) for safe download into Excel / PowerBI / Google Sheets.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function rowsToCsv(
  columns: string[],
  rows: Array<Record<string, unknown>>
): string {
  const header = columns.map(escapeCsvCell).join(",");
  const body = rows.map((row) =>
    columns.map((col) => escapeCsvCell(row[col])).join(",")
  );
  return [header, ...body].join("\n");
}

export function buildReportMandatoryDisclaimer(generatedAtIso: string): string {
  return `VoteTrace Nigeria Non-Partisan Observation Snapshot generated at ${generatedAtIso}. Documents verified citizen-submitted Form EC8A records and official INEC comparisons available at snapshot time. VoteTrace Nigeria is independent of INEC, provides equal data access to all observers and political parties, and never declares or projects election winners.`;
}
