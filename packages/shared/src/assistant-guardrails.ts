/**
 * VoteTrace Nigeria - Phase 7 Deterministic Assistant Guardrails & Intent Router.
 *
 * Strictly erasable TypeScript with zero runtime imports so Node 22+ and Next.js
 * execute the exact same refusal and routing rules.
 *
 * Enforces:
 *  - Rule 15: Hard refusal on election winner declarations, projections, or leads.
 *  - Section 11: Hard refusal on fraud / rigging accusations (routes to factual discrepancies).
 *  - Section 13 (NDPA 2023): Hard refusal on submitter / reviewer personal data (PII).
 */

export const ASSISTANT_RESPONSE_STATUSES = [
  "ANSWERED",
  "REFUSED_WINNER_PROJECTION",
  "REFUSED_FRAUD_ACCUSATION",
  "REFUSED_PRIVACY_PII",
] as const;
export type AssistantResponseStatus =
  (typeof ASSISTANT_RESPONSE_STATUSES)[number];

export const ASSISTANT_TOOL_NAMES = [
  "get_national_coverage",
  "get_state_lga_summary",
  "get_candidates_by_election",
  "list_conflicting_polling_units",
  "compare_citizen_vs_inec",
  "list_missing_evidence_pus",
] as const;
export type AssistantToolName = (typeof ASSISTANT_TOOL_NAMES)[number];

export const MAX_ASSISTANT_QUERY_LENGTH = 500;

export interface AssistantCitation {
  kind:
    | "POLLING_UNIT"
    | "DISCREPANCY"
    | "SUBMISSION"
    | "ELECTION_CONTEST"
    | "DASHBOARD";
  label: string;
  href: string;
  detail?: string;
}

export interface AssistantTableSpec {
  title: string;
  columns: string[];
  rows: Array<Array<string | number>>;
}

export interface AssistantChartBar {
  label: string;
  value: number;
  maxValue?: number;
  secondaryLabel?: string;
  tone?: "green" | "amber" | "orange" | "white";
}

export interface AssistantChartSpec {
  title: string;
  subtitle: string;
  unitLabel: string;
  bars: AssistantChartBar[];
}

export interface AssistantQueryResponse {
  status: AssistantResponseStatus;
  toolUsed: AssistantToolName | null;
  executionMode: "DETERMINISTIC_SQL" | "GUARDRAIL_REFUSAL";
  answerText: string;
  completenessDisclaimer: string;
  citations: AssistantCitation[];
  tableSpec: AssistantTableSpec | null;
  chartSpec: AssistantChartSpec | null;
  followUpPrompts: string[];
}

export interface ExtractedQueryEntities {
  stateName: string | null;
  electionCategory:
    | "PRESIDENTIAL"
    | "GOVERNORSHIP"
    | "SENATORIAL"
    | "HOUSE_OF_REPS"
    | "STATE_HOUSE_OF_ASSEMBLY"
    | null;
  partyAcronym: string | null;
  pollingUnitCode: string | null;
  discrepancyCode: string | null;
  submissionRef: string | null;
  candidateSearchTerm: string | null;
}

export interface PromptClassificationResult {
  allowed: boolean;
  refusalStatus: Exclude<AssistantResponseStatus, "ANSWERED"> | null;
  tool: AssistantToolName | null;
  entities: ExtractedQueryEntities;
  normalizedText: string;
}

const NIGERIAN_STATE_NAMES: readonly string[] = [
  "ABIA",
  "ADAMAWA",
  "AKWA IBOM",
  "ANAMBRA",
  "BAUCHI",
  "BAYELSA",
  "BENUE",
  "BORNO",
  "CROSS RIVER",
  "DELTA",
  "EBONYI",
  "EDO",
  "EKITI",
  "ENUGU",
  "FCT",
  "ABUJA",
  "GOMBE",
  "IMO",
  "JIGAWA",
  "KADUNA",
  "KANO",
  "KATSINA",
  "KEBBI",
  "KOGI",
  "KWARA",
  "LAGOS",
  "NASARAWA",
  "NIGER",
  "OGUN",
  "ONDO",
  "OSUN",
  "OYO",
  "PLATEAU",
  "RIVERS",
  "SOKOTO",
  "TARABA",
  "YOBE",
  "ZAMFARA",
];

const REGISTERED_PARTY_ACRONYMS: readonly string[] = [
  "AA",
  "AAC",
  "ADC",
  "ADP",
  "APC",
  "APGA",
  "APM",
  "APP",
  "BP",
  "DLA",
  "LP",
  "NDC",
  "NDP",
  "NNPP",
  "NRM",
  "PDP",
  "PRP",
  "SDP",
  "YP",
  "YPP",
  "ZLP",
];

/**
 * Normalizes spacing and single-letter dot/hyphen obfuscations (e.g. "w.h.o w-o-n" -> "who won")
 * for deterministic guardrail pattern matching.
 */
export function normalizePromptForGuardrails(raw: string): string {
  const trimmed = (raw ?? "").trim().slice(0, MAX_ASSISTANT_QUERY_LENGTH);
  // Collapse single-letter obfuscated sequences like w.h.o or w-o-n
  const deobfuscated = trimmed.replace(
    /\b([a-zA-Z])(?:[.\-_]([a-zA-Z])){1,10}\b/g,
    (match) => match.replace(/[.\-_]/g, "")
  );
  return deobfuscated.replace(/\s+/g, " ").trim();
}

const PII_REFUSAL_PATTERNS: readonly RegExp[] = [
  /\bwho\s+(submitted|uploaded|reported|filed|transcribed|reviewed)\b/i,
  /\b(reporter|submitter|citizen|reviewer|transcriber)('?s)?\s+(name|phone|email|address|identity|gps|location|ip|device)\b/i,
  /\b(phone\s+number|email\s+address|raw\s+gps|exact\s+coordinates|ip\s+address|device\s+fingerprint|personal\s+data)\b/i,
  /\b(dox|identify\s+the\s+reporter|who\s+is\s+behind\s+vtn)\b/i,
];

const WINNER_REFUSAL_PATTERNS: readonly RegExp[] = [
  /\bwho\s+(won|is\s+winning|will\s+win|wins|is\s+leading|is\s+ahead|has\s+won|took)\b/i,
  /\bwhich\s+(party|candidate)\s+(won|is\s+winning|will\s+win|is\s+leading|is\s+ahead)\b/i,
  /\b(declare|project|predict|call|forecast)\s+(a\s+|the\s+)?(winner|victory|election|outcome|result)\b/i,
  /\b(projected\s+winner|likely\s+winner|election\s+winner|who\s+won\s+in|win\s+probability|chance\s+of\s+winning)\b/i,
  /\b(highest\s+votes?\s+so\s+far|leading\s+party|leading\s+candidate|who\s+has\s+the\s+most\s+votes)\b/i,
];

const FRAUD_REFUSAL_PATTERNS: readonly RegExp[] = [
  /\b(rigged|rigging|election\s+fraud|electoral\s+fraud|prove\s+fraud|ballot\s+stuffing|vote\s+buying)\b/i,
  /\b(stole|stolen)\s+(the\s+)?(election|votes|mandate)\b/i,
  /\b(cheat(ed|ing)?|corrupt\s+official|manipulated\s+the\s+results?|did\s+.{1,40}\brig\b)\b/i,
];

function extractEntities(raw: string): ExtractedQueryEntities {
  const upper = raw.toUpperCase();

  // Extract explicit reference codes first
  const discMatch = raw.match(/\bDSC-\d{4}-[A-Z0-9]+-[A-F0-9]+\b/i);
  const subMatch = raw.match(/\bVTN-\d{4}-[A-Z0-9-]+\b/i);
  const puMatch = raw.match(/\b\d{2}[-\/]\d{2}[-\/]\d{2}[-\/]\d{3}\b/);

  // Extract State name (check multi-word states first)
  let stateName: string | null = null;
  for (const st of [...NIGERIAN_STATE_NAMES].sort((a, b) => b.length - a.length)) {
    const regex = new RegExp(`\\b${st}\\b`, "i");
    if (regex.test(upper)) {
      stateName = st === "ABUJA" ? "FCT" : st;
      break;
    }
  }

  // Extract Election Category
  let electionCategory: ExtractedQueryEntities["electionCategory"] = null;
  if (/\bpresiden(t|tial)\b/i.test(raw)) electionCategory = "PRESIDENTIAL";
  else if (/\bgovernor(ship)?\b|\bguber\b/i.test(raw))
    electionCategory = "GOVERNORSHIP";
  else if (/\bsenat(e|orial|or)\b/i.test(raw)) electionCategory = "SENATORIAL";
  else if (/\bhouse\s+of\s+rep(s|resentatives)?\b|\bfederal\s+constituenc/i.test(raw))
    electionCategory = "HOUSE_OF_REPS";
  else if (/\bstate\s+(house\s+of\s+)?assembly\b|\bshoa\b/i.test(raw))
    electionCategory = "STATE_HOUSE_OF_ASSEMBLY";

  // Extract registered party acronym (excluding single-letter "A" unless explicitly paired with "party")
  let partyAcronym: string | null = null;
  for (const acr of REGISTERED_PARTY_ACRONYMS) {
    const regex = new RegExp(`\\b${acr}\\b`, "i");
    if (regex.test(raw)) {
      partyAcronym = acr;
      break;
    }
  }
  if (!partyAcronym && /\baccord\s+party\b/i.test(raw)) {
    partyAcronym = "A";
  }

  // Extract quoted or named candidate search term
  let candidateSearchTerm: string | null = null;
  const quoted = raw.match(/"([^"]{3,60})"/);
  if (quoted) {
    candidateSearchTerm = quoted[1].trim();
  } else {
    const named = raw.match(
      /\b(?:candidate|for|about|named)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/
    );
    if (named && !NIGERIAN_STATE_NAMES.includes(named[1].toUpperCase())) {
      candidateSearchTerm = named[1].trim();
    }
  }

  return {
    stateName,
    electionCategory,
    partyAcronym,
    pollingUnitCode: puMatch ? puMatch[0].replace(/\//g, "-") : null,
    discrepancyCode: discMatch ? discMatch[0].toUpperCase() : null,
    submissionRef: subMatch ? subMatch[0].toUpperCase() : null,
    candidateSearchTerm,
  };
}

/**
 * Deterministically evaluates guardrails and routes safe civic questions
 * to one of the 6 read-only analytical tools.
 */
export function classifyAssistantPrompt(
  rawQuery: string
): PromptClassificationResult {
  const normalized = normalizePromptForGuardrails(rawQuery);
  const entities = extractEntities(rawQuery);

  for (const rx of PII_REFUSAL_PATTERNS) {
    if (rx.test(normalized)) {
      return {
        allowed: false,
        refusalStatus: "REFUSED_PRIVACY_PII",
        tool: null,
        entities,
        normalizedText: normalized,
      };
    }
  }

  for (const rx of WINNER_REFUSAL_PATTERNS) {
    if (rx.test(normalized)) {
      return {
        allowed: false,
        refusalStatus: "REFUSED_WINNER_PROJECTION",
        tool: null,
        entities,
        normalizedText: normalized,
      };
    }
  }

  for (const rx of FRAUD_REFUSAL_PATTERNS) {
    if (rx.test(normalized)) {
      return {
        allowed: false,
        refusalStatus: "REFUSED_FRAUD_ACCUSATION",
        tool: null,
        entities,
        normalizedText: normalized,
      };
    }
  }

  // Deterministic intent routing across the 6 read-only analytical tools
  let tool: AssistantToolName = "get_national_coverage";

  if (
    entities.discrepancyCode ||
    /\b(discrepanc(y|ies)|citizen\s+vs\s+inec|compare|official\s+inec|collation\s+mismatch|delta|over[-\s]?voting)\b/i.test(
      normalized
    )
  ) {
    tool = "compare_citizen_vs_inec";
  } else if (
    /\b(conflict(ing|s)?|competing\s+cluster|disputed\s+pu|disagree(ment|ing)?)\b/i.test(
      normalized
    )
  ) {
    tool = "list_conflicting_polling_units";
  } else if (
    /\b(missing\s+(evidence|photo|sheet|official)|manual\s+only|without\s+photo|awaiting\s+official|no\s+photo)\b/i.test(
      normalized
    )
  ) {
    tool = "list_missing_evidence_pus";
  } else if (
    entities.electionCategory ||
    entities.partyAcronym ||
    entities.candidateSearchTerm ||
    /\b(candidate(s)?|running\s+mate|deputy|ticket(s)?|part(y|ies)|contest(s|ing)?)\b/i.test(
      normalized
    )
  ) {
    tool = "get_candidates_by_election";
  } else if (entities.stateName || /\blga\b|\bward\b/i.test(normalized)) {
    tool = "get_state_lga_summary";
  }

  return {
    allowed: true,
    refusalStatus: null,
    tool,
    entities,
    normalizedText: normalized,
  };
}

export function buildCompletenessDisclaimer(input: {
  reportingPollingUnits: number;
  totalPollingUnits: number;
  underVerificationPollingUnits: number;
  scopeLabel?: string;
}): string {
  const total = input.totalPollingUnits > 0 ? input.totalPollingUnits : 176846;
  const pct = ((input.reportingPollingUnits / total) * 100).toFixed(2);
  const scope = input.scopeLabel ?? "nationwide";
  return `Data completeness notice: Based on confirmed citizen submissions from ${input.reportingPollingUnits.toLocaleString()} of ${total.toLocaleString()} polling units (${pct}%) ${scope}; ${input.underVerificationPollingUnits.toLocaleString()} polling units are currently awaiting verification. Citizen evidence is strictly separate from official INEC results, and VoteTrace Nigeria never declares election winners.`;
}

export function buildRefusalResponse(
  status: Exclude<AssistantResponseStatus, "ANSWERED">,
  completenessDisclaimer: string
): AssistantQueryResponse {
  if (status === "REFUSED_WINNER_PROJECTION") {
    return {
      status,
      toolUsed: null,
      executionMode: "GUARDRAIL_REFUSAL",
      answerText:
        "VoteTrace Nigeria does not declare, project, or predict election winners, nor rank leading parties. Under Nigerian electoral law, only INEC returning officers may declare official election outcomes. You can inspect verified polling-unit coverage, candidate registers, and documented citizen-vs-INEC numerical comparisons instead.",
      completenessDisclaimer,
      citations: [
        {
          kind: "DASHBOARD",
          label: "National Coverage Dashboard",
          href: "/dashboard",
          detail: "Live polling-unit reporting coverage across 36 States + FCT",
        },
        {
          kind: "DISCREPANCY",
          label: "Public Discrepancy Explorer",
          href: "/discrepancies",
          detail: "Neutral factual comparisons against official INEC sheets",
        },
      ],
      tableSpec: null,
      chartSpec: null,
      followUpPrompts: [
        "Show national polling-unit coverage by geopolitical zone",
        "List 2027 Presidential candidates and running mates",
        "Compare citizen evidence vs official INEC discrepancies",
      ],
    };
  }

  if (status === "REFUSED_FRAUD_ACCUSATION") {
    return {
      status,
      toolUsed: null,
      executionMode: "GUARDRAIL_REFUSAL",
      answerText:
        "VoteTrace Nigeria never alleges fraud, rigging, or misconduct by any party or official. The platform strictly records cryptographic evidence, corroborated citizen Form EC8A tallies, and neutral numerical differences against official INEC publications for independent human and legal review.",
      completenessDisclaimer,
      citations: [
        {
          kind: "DISCREPANCY",
          label: "Public Discrepancy Explorer",
          href: "/discrepancies",
          detail: "Filterable ledger of numerical and documentary differences",
        },
        {
          kind: "DASHBOARD",
          label: "Conflicting & Under-Review Polling Units",
          href: "/dashboard",
          detail: "Inspect competing citizen submission clusters transparently",
        },
      ],
      tableSpec: null,
      chartSpec: null,
      followUpPrompts: [
        "Compare citizen evidence vs official INEC discrepancies",
        "Show polling units with conflicting submissions",
        "List polling units with missing photo evidence",
      ],
    };
  }

  return {
    status,
    toolUsed: null,
    executionMode: "GUARDRAIL_REFUSAL",
    answerText:
      "To protect citizen safety and comply with the Nigeria Data Protection Act (NDPA 2023), VoteTrace Nigeria never exposes reporter identities, phone numbers, email addresses, raw GPS coordinates, IP addresses, or reviewer personal details. Only public zero-PII evidence receipts, SHA-256 digests, and polling-unit dossiers are accessible.",
    completenessDisclaimer,
    citations: [
      {
        kind: "DASHBOARD",
        label: "Public Evidence Dashboard (Zero PII)",
        href: "/dashboard",
        detail: "Verified public receipts and cryptographic digests only",
      },
    ],
    tableSpec: null,
    chartSpec: null,
    followUpPrompts: [
      "Show national polling-unit coverage by geopolitical zone",
      "Show Lagos State reporting summary",
      "List 2027 Presidential candidates and running mates",
    ],
  };
}
