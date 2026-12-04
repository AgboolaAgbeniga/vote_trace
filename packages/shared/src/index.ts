export type GeopoliticalZone =
  | "North Central"
  | "North East"
  | "North West"
  | "South East"
  | "South South"
  | "South West";

export type ElectionCategory =
  | "PRESIDENTIAL"
  | "GOVERNORSHIP"
  | "SENATORIAL"
  | "HOUSE_OF_REPS"
  | "STATE_HOUSE_OF_ASSEMBLY";

export type CandidacyStatus =
  | "PUBLISHED"
  | "WITHDRAWN"
  | "SUBSTITUTED"
  | "COURT_ORDERED"
  | "DISQUALIFIED";

export type PartyRegistrationStatus =
  | "REGISTERED"
  | "COURT_REINSTATED"
  | "DEREGISTERED_HISTORICAL";

export interface NigerianState {
  id: number;
  inecCode: string; // e.g. "24" for Lagos, "37" for FCT
  name: string;
  capital: string;
  geopoliticalZone: GeopoliticalZone;
  officialLgaCount: number;
  officialWardCount: number;
  officialPuCount: number;
  registeredVoters2023?: number;
}

export interface LocalGovernment {
  id: number;
  stateId: number;
  inecCode: string; // "SS-LL" e.g. "24-08"
  name: string;
  officialWardCount: number;
  officialPuCount: number;
}

export interface Constituency {
  id: number;
  stateId: number;
  category: Exclude<ElectionCategory, "PRESIDENTIAL" | "GOVERNORSHIP">;
  inecCode: string; // e.g. "SD/070/LA", "FC/210/LA"
  name: string;
}

export interface Ward {
  id: number;
  localGovernmentId: number;
  stateId: number;
  senatorialConstituencyId?: number;
  federalConstituencyId?: number;
  stateConstituencyId?: number;
  inecCode: string; // "SS-LL-WW" e.g. "24-08-05"
  name: string;
  officialPuCount: number;
}

export interface PollingUnit {
  id: string;
  stateId: number;
  localGovernmentId: number;
  wardId: number;
  puCode: string; // Canonical "24-08-05-012"
  legacyPuCode?: string; // Historical "24/08/05/012"
  name: string;
  addressDescription: string;
  registeredVoters: number;
  latitude?: number;
  longitude?: number;
  isActive: boolean;
  historicalBoundaryNotes?: string[];
}

export interface HydratedPollingUnit extends PollingUnit {
  stateName: string;
  lgaName: string;
  wardName: string;
}

export interface PoliticalParty {
  id: number;
  acronym: string;
  name: string;
  registrationStatus: PartyRegistrationStatus;
  foundedYear?: number;
  officialWebsite?: string;
  headquarters?: string;
  nationalChairman?: string;
  historicalNotes?: string;
}

export interface FormSummaryFieldSpec {
  key:
    | "registered_voters"
    | "accredited_voters"
    | "ballot_papers_issued"
    | "unused_ballot_papers"
    | "spoiled_ballot_papers"
    | "rejected_votes"
    | "total_valid_votes"
    | "total_votes_cast";
  label: string;
  required: boolean;
  ec8aSerialLine: number;
}

export interface FormTemplateSchema {
  schemaVersion: "1.0";
  officialFormCode: "EC8A" | "EC8A(I)" | "EC8A(II)";
  category: ElectionCategory;
  paperColorBand: string;
  requiresWordsAndFiguresOnOcr: boolean;
  summaryFields: FormSummaryFieldSpec[];
  deterministicRules: Array<
    | "NON_NEGATIVE_INTEGERS"
    | "SUM_PARTY_VOTES_EQUALS_VALID"
    | "VALID_PLUS_REJECTED_EQUALS_TOTAL_CAST"
    | "TOTAL_CAST_LTE_ACCREDITED"
    | "ACCREDITED_LTE_REGISTERED"
  >;
}

export interface Election {
  id: string;
  electionYear: number;
  category: ElectionCategory;
  title: string;
  stateId: number | null;
  constituencyId: number | null;
  electionDate: string;
  officialFormCode: "EC8A" | "EC8A(I)" | "EC8A(II)";
  formTemplateSchema: FormTemplateSchema;
  status: "UPCOMING" | "ACTIVE" | "COMPLETED";
}

export interface Candidate {
  id: string;
  fullName: string;
  qualifications: string[];
  ageAtElection?: number;
  stateOfOrigin?: string;
}

export interface Candidacy {
  id: string;
  electionId: string;
  politicalPartyId: number;
  candidateId: string;
  deputyOrRunningMateId?: string;
  positionTitle: string;
  versionNumber: number;
  isCurrent: boolean;
  candidacyStatus: CandidacyStatus;
  sourceDocumentUrl: string;
  publicationDate: string;
  supersededById?: string;
  changeReason?: string;
}

export interface HydratedCandidacy extends Candidacy {
  candidate: Candidate;
  runningMate?: Candidate;
  party: PoliticalParty;
  electionTitle: string;
  electionCategory: ElectionCategory;
  stateName?: string;
  constituencyName?: string;
}

export interface NationalElectoralSummary {
  totalStatesAndFct: number;
  totalLocalGovernments: number;
  totalWards: number;
  totalPollingUnits: number;
  registeredPoliticalParties: number;
  senatorialDistricts: number;
  federalConstituencies: number;
  stateConstituencies: number;
}

/**
 * Normalizes official INEC polling-unit codes from slash/space/dot delimiters
 * (e.g. "24/08/05/012" or "24 08 05 012") to canonical hyphenated "24-08-05-012".
 */
export function normalizePuCode(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[\/\.\s_]+/g, "-")
    .replace(/-+/g, "-");
}

export const EC8A_BASE_SUMMARY_FIELDS: FormSummaryFieldSpec[] = [
  {
    key: "registered_voters",
    label: "Number of Voters on the Register",
    required: false,
    ec8aSerialLine: 1,
  },
  {
    key: "accredited_voters",
    label: "Number of Accredited Voters (BVAS)",
    required: true,
    ec8aSerialLine: 2,
  },
  {
    key: "ballot_papers_issued",
    label: "Number of Ballot Papers Issued to Polling Unit",
    required: false,
    ec8aSerialLine: 3,
  },
  {
    key: "unused_ballot_papers",
    label: "Number of Unused Ballot Papers",
    required: false,
    ec8aSerialLine: 4,
  },
  {
    key: "spoiled_ballot_papers",
    label: "Number of Spoiled Ballot Papers",
    required: false,
    ec8aSerialLine: 5,
  },
  {
    key: "rejected_votes",
    label: "Number of Rejected Ballots",
    required: true,
    ec8aSerialLine: 6,
  },
  {
    key: "total_valid_votes",
    label: "Total Number of Valid Votes",
    required: true,
    ec8aSerialLine: 7,
  },
  {
    key: "total_votes_cast",
    label: "Total Number of Used Ballot Papers (Votes Cast)",
    required: true,
    ec8aSerialLine: 8,
  },
];

export function buildFormTemplate(
  category: ElectionCategory,
  officialFormCode: "EC8A" | "EC8A(I)" | "EC8A(II)",
  paperColorBand: string
): FormTemplateSchema {
  return {
    schemaVersion: "1.0",
    officialFormCode,
    category,
    paperColorBand,
    requiresWordsAndFiguresOnOcr: true,
    summaryFields: EC8A_BASE_SUMMARY_FIELDS,
    deterministicRules: [
      "NON_NEGATIVE_INTEGERS",
      "SUM_PARTY_VOTES_EQUALS_VALID",
      "VALID_PLUS_REJECTED_EQUALS_TOTAL_CAST",
      "TOTAL_CAST_LTE_ACCREDITED",
    ],
  };
}

// =========================================================
// PHASE 2: AUTHENTICATION, USER PROFILES & SAVED POLLING UNITS
// =========================================================

export type AuthProvider = "GOOGLE" | "EMAIL" | "PHONE";

export type UserRole =
  | "CITIZEN"
  | "VERIFIED_REPORTER"
  | "INDEPENDENT_REVIEWER"
  | "AUDITOR"
  | "ADMIN";

export type ReporterVerificationStatus =
  | "STANDARD"
  | "EMAIL_VERIFIED"
  | "PHONE_VERIFIED"
  | "ACCREDITED_OBSERVER";

export type LocationVerificationStatus =
  | "GPS_NEAR_POLLING_UNIT"
  | "GPS_CAPTURED_DISTANT"
  | "PERMISSION_UNAVAILABLE"
  | "NOT_APPLICABLE_DESKTOP";

export interface UserAccount {
  id: string;
  email: string | null;
  phone: string | null;
  authProvider: AuthProvider;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  reporterVerificationStatus: ReporterVerificationStatus;
  preferredLanguage: "en" | "ha" | "yo" | "ig" | "pcm";
  submissionCount: number;
  updatedAt: string;
}

export interface SavedPollingUnit {
  id: string;
  userId: string;
  pollingUnitId: string;
  label: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HydratedSavedPollingUnit extends SavedPollingUnit {
  pollingUnit: HydratedPollingUnit;
}

export interface AuthenticatedCitizen {
  user: UserAccount;
  profile: UserProfile;
  savedPollingUnits: HydratedSavedPollingUnit[];
  primaryPollingUnit: HydratedSavedPollingUnit | null;
}

export interface SubmissionHistoryItem {
  id: string;
  evidenceReferenceNo: string;
  electionTitle: string;
  pollingUnitCode: string;
  pollingUnitName: string;
  method: "MANUAL_ONLY" | "PHOTO_ONLY" | "COMBINED";
  status: string;
  serverReceivedAt: string;
}

export const LOCATION_CONSENT_VERSION = "2027.1-ndpa";

export const LOCATION_CONSENT_DISCLOSURE =
  "Optional supplementary evidence: if you grant location access, VoteTrace checks approximate distance to the selected polling unit. Raw coordinates are encrypted, never shown publicly, never treated as sole proof of presence, and automatically purged 90 days after the election. You can decline and still submit reports.";

/**
 * Great-circle Haversine distance in meters between two WGS84 coordinates.
 */
export function computeDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function classifyLocationProximity(
  distanceMeters: number | null | undefined
): LocationVerificationStatus {
  if (distanceMeters === null || distanceMeters === undefined || Number.isNaN(distanceMeters)) {
    return "PERMISSION_UNAVAILABLE";
  }
  return distanceMeters <= 500
    ? "GPS_NEAR_POLLING_UNIT"
    : "GPS_CAPTURED_DISTANT";
}
