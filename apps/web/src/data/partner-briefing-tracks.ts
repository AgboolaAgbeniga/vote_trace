export type PartnerBriefingSector =
  | "cso"
  | "international"
  | "faith"
  | "civic"
  | "party";

export interface PartnerBriefingTrack {
  id: PartnerBriefingSector;
  label: string;
  shortLabel: string;
  headline: string;
  subtitle: string;
  keyDeliverables: Array<{ title: string; detail: string }>;
  safeguards: Array<{ title: string; detail: string }>;
  recommendedLinks: Array<{ label: string; href: string }>;
  executiveSummaryBullets: string[];
  defaultSubject: string;
}

export const PARTNER_BRIEFING_TRACKS: PartnerBriefingTrack[] = [
  {
    id: "cso",
    label: "Nigerian Election CSOs, Observers & Fact-Checkers",
    shortLabel: "CSOs & Fact-Checkers",
    headline: "Open Election Observation & Form EC8A Audit Infrastructure",
    subtitle:
      "Equip parallel vote tabulation teams, community observers, and fact-checking desks with deterministic, zero-AI polling-unit evidence across all 176,846 INEC polling units.",
    keyDeliverables: [
      {
        title: "Full 176,846-Polling-Unit INEC Register",
        detail:
          "Pre-indexed coverage of 36 States + FCT, 774 LGAs, 8,809 Wards, 22 political parties, and 15,128 2027 candidacies ready on Day 1.",
      },
      {
        title: "Duplicate-Safe Witness & Anomaly Ledger",
        detail:
          "Perceptual DCT pHash groups identical forwarded Form EC8A photos cleanly while preserving minority or conflicting counts side by side.",
      },
      {
        title: "Cryptographic SHA-256 + RFC 6962 Provenance",
        detail:
          "Client devices compute SHA-256 hashes before upload, anchor hourly batches into public Merkle trees, and verify offline bundles at /integrity.",
      },
      {
        title: "Read-Only Scoped Partner API Keys & Bulk Exports",
        detail:
          "Manage observer delegates per state and export zero-PII JSON/CSV coverage datasets directly inside /partners.",
      },
    ],
    safeguards: [
      {
        title: "Strict Zero-AI Tally Verification",
        detail:
          "No generative AI ever alters, interpolates, or projects electoral totals; every verification step is deterministic and human-audited.",
      },
      {
        title: "Automatic EXIF Stripping & 90-Day GPS Cap",
        detail:
          "Reporter device signatures are scrubbed before public archival, protecting grassroots observers against targeted retaliation.",
      },
      {
        title: "2G/Offline IndexedDB Queue Resilience",
        detail:
          "Field submissions queue reliably during cellular congestion at polling stations without relying on unverified chat forwards.",
      },
    ],
    recommendedLinks: [
      { label: "37-State Elections Directory", href: "/elections" },
      { label: "Offline Evidence Verifier", href: "/integrity" },
      { label: "Observers & Partners Portal", href: "/partners" },
    ],
    executiveSummaryBullets: [
      "Apache-2.0 open-source codebase (https://github.com/votetrace-ng/vote_trace) with zero proprietary vendor lock-in.",
      "Blind dual-transcription workflows never erase conflicting citizen Form EC8A uploads or announce uncertified winners.",
      "5-language citizen accessibility (English, Hausa, Yoruba, Igbo, Nigerian Pidgin) lowers barriers for rural observer deployment.",
      "Ready for Track 2 CSO consortium grants, fiscal hosting alignment, and Election-Day IReV delta audits.",
    ],
    defaultSubject: "CSO Observation Partnership & 2027 Consortium Briefing",
  },
  {
    id: "international",
    label: "UN Agencies, International Donors & Democracy Missions",
    shortLabel: "UN & International Missions",
    headline: "SDG 16 Digital Public Infrastructure for 2027 Election Transparency",
    subtitle:
      "Review how VoteTrace delivers transparent, locally owned Nigerian civic infrastructure aligned with UN SDGs, NDPA 2023 privacy standards, and open security verification.",
    keyDeliverables: [
      {
        title: "Direct UN SDG 16, 10, 17, 9 & 5 Mapping",
        detail:
          "Built explicitly to advance peaceful inclusive institutions (16.1, 16.6, 16.7, 16.10), marginalized-language equity (10.2), and women's visibility (5.5).",
      },
      {
        title: "Reusable Open Verification Standard (@votetrace/verifier)",
        detail:
          "Publishes RFC 6962 Merkle proofs and FreeTSA RFC 3161 timestamps under Apache-2.0 so mission analysts audit data without server trust.",
      },
      {
        title: "Zero-PII Public Datasets & Audit Trails",
        detail:
          "Accredited missions access disaggregated state/LGA coverage feeds and discrepancy flags with zero reporter personal data exposed.",
      },
      {
        title: "Five-Language Civic Literacy Hub",
        detail:
          "Includes verified INEC timetable guides, BVAS procedures, and disinformation checklists across Hausa, Yoruba, Igbo, Pidgin, and English.",
      },
    ],
    safeguards: [
      {
        title: "Non-Partisan Governance Charter",
        detail:
          "Database-enforced separation prevents political party accounts or staff from censoring minority reports or elevating to moderation roles.",
      },
      {
        title: "Independent of INEC & Electoral Commissions",
        detail:
          "Operates strictly as an open, non-governmental documentation layer respecting INEC as the sole statutory returning body.",
      },
      {
        title: "NDPA 2023 Privacy & Legal Hold Ready",
        detail:
          "Enforces data minimization, 30-day draft purge, 90-day GPS anonymization, and WORM-immutable audit logging.",
      },
    ],
    recommendedLinks: [
      { label: "UN SDG Alignment Overview", href: "/#sdg-alignment" },
      { label: "Cryptographic Trust Architecture", href: "/integrity" },
      { label: "2027 Civic Knowledge Blog", href: "/blog" },
    ],
    executiveSummaryBullets: [
      "Full 176,846 polling-unit INEC hierarchy deployed live ahead of Nigeria's Jan 16 & Feb 6, 2027 General Elections.",
      "Zero-AI cryptographic architecture guarantees mathematical auditability and defends against synthetic result manipulation.",
      "Track 1 open-source applications submitted to Mozilla Foundation, Open Technology Fund, Cloudflare Project Galileo, and Open Source Collective.",
      "Ready for international observer mission accreditation (/partners) and open-data technical collaboration.",
    ],
    defaultSubject: "UN / International Mission Technical & SDG 16 Inquiry",
  },
  {
    id: "faith",
    label: "Interfaith Peacebuilding, Christian & Islamic Bodies",
    shortLabel: "Faith & Peace Bodies",
    headline: "Supporting Peaceful, Rumor-Resistant Community Participation",
    subtitle:
      "Share calm, factual, non-partisan 2027 voter education guides in five Nigerian languages and help community peace ambassadors verify rumors before tension spreads.",
    keyDeliverables: [
      {
        title: "Multilingual Voter Education for Local Congregations",
        detail:
          "Ready-to-share guides covering official election dates, PVC/BVAS checks, and peaceful queue rights in English, Hausa, Yoruba, Igbo, and Pidgin.",
      },
      {
        title: "Rapid Fact-Check Against Forged Form EC8A Rumors",
        detail:
          "Peace desks can verify 9-digit polling unit delimitation codes and cross-check arithmetic against BVAS accreditation limits within seconds.",
      },
      {
        title: "Equal Non-Partisan Parity Across All Communities",
        detail:
          "VoteTrace carries zero political ads, promotes zero candidates, and treats all 36 States + FCT and all 22 parties identically.",
      },
      {
        title: "Zero-Risk Citizen Sharing Protections",
        detail:
          "Public submissions strip phone camera EXIF metadata and never disclose reporter names or home details.",
      },
    ],
    safeguards: [
      {
        title: "SDG 16.1 Peace-First Charter",
        detail:
          "Platform copy and verification workflows de-escalate unverified hearsay by separating verified paper records from unverified forward chains.",
      },
      {
        title: "Zero Winner Declarations or Projections",
        detail:
          "Never calls races prematurely on Election Night, helping prevent conflict triggered by premature victory claims.",
      },
      {
        title: "Respects Physical Polling Secrecy",
        detail:
          "Explains clearly that voters keep cameras away inside secret voting booths and photograph only publicly posted Form EC8A sheets.",
      },
    ],
    recommendedLinks: [
      { label: "5-Language 2027 Voter Guide", href: "/guides/nigeria-2027-election-guide-hausa-yoruba-igbo-pidgin" },
      { label: "Spot Fake Form EC8A Guide", href: "/blog/how-to-spot-fake-form-ec8a-and-ai-election-disinformation" },
      { label: "Polling Unit Code Search", href: "/polling-units" },
    ],
    executiveSummaryBullets: [
      "Neutral civic peace tool welcoming Christian, Islamic, and joint interfaith networks under identical non-partisan terms.",
      "Protects youth peace ambassadors and diocesan/mosque monitors with zero-PII uploads and EXIF metadata stripping.",
      "Provides printable/WhatsApp-ready voter literacy checklists in Hausa, Yoruba, Igbo, Nigerian Pidgin, and English.",
      "Preserves transparent community evidence to support peaceful dialogue and official Peace Accord structures.",
    ],
    defaultSubject: "Interfaith Peace Network & Community Voter Literacy Inquiry",
  },
  {
    id: "civic",
    label: "Legal, Media, Women & Disability Inclusion Institutions",
    shortLabel: "Legal, Media & Inclusion",
    headline: "Section 84 Digital Provenance, Press Verification & WCAG AA Inclusion",
    subtitle:
      "Inspect VoteTrace's Evidence Act Section 84 offline audit bundles, newsroom candidate search across 15,128 candidacies, and high-contrast accessible design.",
    keyDeliverables: [
      {
        title: "Evidence Act Section 84 Verification Bundles",
        detail:
          "Downloadable JSON evidence packages combine client-side SHA-256 digests, RFC 6962 Merkle proofs, and RFC 3161 FreeTSA timestamps.",
      },
      {
        title: "Newsroom & Tribunal Research Archive",
        detail:
          "Instant lookup of 176,846 polling units, 109 Senate, 360 House, and 993 State Assembly constituencies plus all 15,128 candidates.",
      },
      {
        title: "WCAG AA Accessibility & Older-Citizen Legibility",
        detail:
          "Engineered on high-contrast white paper surfaces (#FFFFFF canvas, #111827 ink) paired with full 5-language civic terminology.",
      },
      {
        title: "Gender & Inclusion Visibility (SDG 5.5 & 10.2)",
        detail:
          "Structured public directories make women candidates and polling accessibility conditions transparently trackable across all 774 LGAs.",
      },
    ],
    safeguards: [
      {
        title: "Non-Alteration Chain of Custody",
        detail:
          "Appended RFC 6962 Merkle checkpoints prevent silent post-upload modification or removal of submitted Form EC8A files.",
      },
      {
        title: "Legal Hold & Data Minimization",
        detail:
          "Supports formal court Legal Hold locks while purging ephemeral device metadata after 90 days under NDPA 2023.",
      },
      {
        title: "Independent Legal Research Readiness",
        detail:
          "Any lawyer, editor, or researcher can verify evidence bundles offline in /integrity without trusting live servers.",
      },
    ],
    recommendedLinks: [
      { label: "Election Tribunal & s.84 Guide", href: "/blog/nigeria-election-tribunal-process-electoral-act-deadlines-2027" },
      { label: "Run Offline Verifier", href: "/integrity" },
      { label: "Search All 15,128 Candidates", href: "/candidates" },
    ],
    executiveSummaryBullets: [
      "Deterministic SHA-256 + RFC 6962 + FreeTSA RFC 3161 proof chain aligns digital captures with Evidence Act Section 84 scrutiny.",
      "High-contrast accessible interface supports voters with visual or cognitive accessibility barriers and older citizens.",
      "Accredited media and bar/inclusion desks gain scoped read-only API exports via /partners.",
      "Apache-2.0 open architecture lets external cybersecurity and legal counsel inspect every line of verification logic.",
    ],
    defaultSubject: "Legal, Media or Accessibility Review Collaboration",
  },
  {
    id: "party",
    label: "Political Party Secretariats & IPAC Liaison Desks",
    shortLabel: "Political Parties & IPAC",
    headline: "Equal-Access Transparency Across All 22 INEC-Registered Parties",
    subtitle:
      "Verify your party's official INEC insignia and candidate listings, equip polling-unit agents with SHA-256 EC8A sealing, and inspect conflict-of-interest walls.",
    keyDeliverables: [
      {
        title: "Equal Profiles for All 22 Registered Parties",
        detail:
          "Every INEC party has an identical directory page (/parties/[acronym]), official logo, and searchable constituency candidate roster.",
      },
      {
        title: "Tamper-Evident EC8A Proof for Party Agents",
        detail:
          "Polling agents from any party can seal duplicate Form EC8A sheets immediately after public counting with SHA-256 and timestamps.",
      },
      {
        title: "Database-Enforced Conflict-of-Interest Firewall",
        detail:
          "Party workspaces receive full read/export parity while schema triggers strictly forbid partisan accounts from platform moderation roles.",
      },
      {
        title: "Constituency & Candidate Roster Audit Desk",
        detail:
          "Spot any official INEC transposition error in your candidate or constituency records and submit verified corrections anytime.",
      },
    ],
    safeguards: [
      {
        title: "No Unilateral Deletion of Competing Evidence",
        detail:
          "When citizen uploads and party agent sheets diverge, both remain preserved with provenance tags rather than overwriting each other.",
      },
      {
        title: "Equal Technical Rate Limits & API Scopes",
        detail:
          "All accredited party situation rooms operate on identical 120 RPM read-only scopes and identical invitation terms via IPAC.",
      },
      {
        title: "Zero Partisan Advertising or Endorsements",
        detail:
          "VoteTrace accepts zero campaign funds and prohibits political promotion across all pages and WhatsApp channels.",
      },
    ],
    recommendedLinks: [
      { label: "Browse All 22 Parties", href: "/parties" },
      { label: "Search 15,128 Candidates", href: "/candidates" },
      { label: "Read Non-Partisan Charter", href: "/methodology" },
    ],
    executiveSummaryBullets: [
      "Identical invitation and Partner Situation Room access offered equally across IPAC and all 22 INEC-registered political parties.",
      "Party secretariats can delegate read-only analysts by state using expiring 30-day SHA-256 team invitations.",
      "Database rules (`POLITICAL_PARTY` conflict-of-interest check) protect independent review neutrality.",
      "Direct secretariat correction desk at /contact ensures INEC candidate and delimitation records stay accurate.",
    ],
    defaultSubject: "Political Party Liaison & Candidate Roster Audit",
  },
];

export function resolvePartnerBriefingSector(
  raw: string | undefined
): PartnerBriefingSector {
  const clean = (raw ?? "").trim().toLowerCase();
  if (
    clean === "cso" ||
    clean === "international" ||
    clean === "faith" ||
    clean === "civic" ||
    clean === "party"
  ) {
    return clean;
  }
  return "cso";
}
