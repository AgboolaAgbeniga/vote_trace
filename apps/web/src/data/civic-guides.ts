export interface CivicGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface CivicGuideFaq {
  question: string;
  answer: string;
}

export interface CivicGuide {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readMinutes: number;
  keywords: string[];
  sections: CivicGuideSection[];
  faqs: CivicGuideFaq[];
  relatedLinks: Array<{ label: string; href: string }>;
}

export const CIVIC_GUIDES: CivicGuide[] = [
  {
    slug: "how-to-check-your-polling-unit-nigeria-2027",
    title: "How to Check Your Polling Unit in Nigeria for the 2027 General Elections",
    shortTitle: "How to Check Your Polling Unit (2027)",
    description:
      "Step-by-step guide to finding your INEC polling unit code (SS-LL-WW-PPP), verifying ward delimitation across 176,846 polling units, and adopting your polling unit before Election Day.",
    category: "VOTER PREPARATION",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readMinutes: 4,
    keywords: [
      "how to check my polling unit Nigeria 2027",
      "INEC polling unit code lookup SS-LL-WW-PPP",
      "find my polling unit Nigeria",
      "check rumfar zabe INEC",
      "ibudo idibo Nigeria 2027",
    ],
    sections: [
      {
        heading: "Understanding Your INEC Polling-Unit Delimitation Code (SS-LL-WW-PPP)",
        paragraphs: [
          "Every official polling unit across Nigeria's 36 States and the Federal Capital Territory (FCT Abuja) is identified by an official 4-part INEC code formatted as State (SS), Local Government Area (LL), Registration Area or Ward (WW), and Polling Unit number (PPP).",
          "Following INEC's nationwide expansion from voting points to full polling units, Nigeria now maintains 176,846 active polling units across 8,809 wards and 774 Local Government Areas.",
        ],
        bullets: [
          "SS (2 digits): State code from 01 (Abia) through 37 (FCT Abuja).",
          "LL (2 digits): Local Government Area within that State.",
          "WW (2 digits): Registration Area (Ward) inside the LGA.",
          "PPP (3 digits): Specific polling station (primary school, civic hall, or public square).",
        ],
      },
      {
        heading: "3 Ways to Look Up Your Polling Unit on VoteTrace Nigeria",
        paragraphs: [
          "You do not need an account to browse VoteTrace's complete 176,846 polling-unit register. Public search works cleanly on low-bandwidth 2G and 3G mobile connections.",
        ],
        bullets: [
          "Search by Exact Code: Type your code such as 24-08-05-012 directly on /polling-units or the homepage lookup bar.",
          "Search by Landmark or Community Name: Enter your school, market, street, or village name (for example Falomo, Wuse, or Jakara).",
          "Browse State and LGA Directories: Open /elections to drill down from State to LGA to Ward and click directly into any polling unit ledger.",
        ],
      },
      {
        heading: "Why Adopting Your Polling Unit Before Election Day Matters",
        paragraphs: [
          "When citizens save or adopt their polling unit in their VoteTrace profile ahead of Election Day, coverage gaps become visible across all 774 LGAs, ensuring remote rural units have independent citizen witnesses present when the Presiding Officer announces counts publicly.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many official INEC polling units are in Nigeria for 2027?",
        answer:
          "There are 176,846 official INEC polling units across 8,809 Registration Areas/Wards, 774 Local Government Areas, and 36 States plus FCT Abuja.",
      },
      {
        question: "Can I look up my polling unit in Hausa, Yorùbá, Igbo, or Pidgin?",
        answer:
          "Yes. Switch languages at any time using the header or footer selector on VoteTrace Nigeria to read instructions and polling-unit pages in English, Hausa, Yorùbá, Igbo, or Nigerian Pidgin.",
      },
      {
        question: "Do I need to create an account just to check polling units?",
        answer:
          "No. Searching polling units, wards, registered political parties, and 2027 candidacies is completely open without login.",
      },
    ],
    relatedLinks: [
      { label: "Open Polling Unit Finder (176,846 Units)", href: "/polling-units" },
      { label: "Browse All 36 States + FCT & 774 LGAs", href: "/elections" },
      { label: "Explore Interactive Nigeria Map", href: "/map" },
    ],
  },
  {
    slug: "inec-form-ec8a-explained",
    title: "INEC Form EC8A Explained: How Polling-Unit Results Are Documented",
    shortTitle: "INEC Form EC8A Explained",
    description:
      "Learn what INEC Form EC8A (plus EC8A(I) and EC8A(II)) records at Nigerian polling units, how accredited voters reconcile with total valid and rejected votes, and how to photograph it clearly.",
    category: "ELECTORAL FORMS",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readMinutes: 5,
    keywords: [
      "what is Form EC8A INEC Nigeria",
      "Form EC8A polling unit result sheet",
      "Electoral Act 2022 overvoting rule",
      "EC8A EC8B EC8C collation Nigeria",
    ],
    sections: [
      {
        heading: "What Is Form EC8A in Nigerian Elections?",
        paragraphs: [
          "Form EC8A is the primary Statement of Result completed at a polling unit immediately after ballots are sorted and counted aloud in public view. Under Nigeria's Electoral Act, every subsequent collation stage (Ward EC8B, LGA EC8C, State EC8D, and National EC8E) aggregates figures originating from Form EC8A.",
        ],
        bullets: [
          "EC8A: Used for Presidential and National Assembly contests where applicable.",
          "EC8A(I): Used for Senatorial or Governorship polling-unit statements depending on the election cycle.",
          "EC8A(II): Used for House of Representatives or State House of Assembly statements.",
        ],
      },
      {
        heading: "Key Mathematical Reconciliation Checks on Form EC8A",
        paragraphs: [
          "Every legitimate Form EC8A contains header reconciliation counts alongside party-by-party vote scores. VoteTrace Nigeria checks deterministic arithmetic rules automatically without discarding citizen evidence.",
        ],
        bullets: [
          "Total Votes Cast equals Total Valid Votes plus Rejected Ballots.",
          "Total Votes Cast must not exceed Total Accredited Voters (BVAS accreditation threshold under the Electoral Act).",
          "Sum of individual party votes equals Total Valid Votes.",
        ],
      },
      {
        heading: "Best Practices When Photographing Publicly Pasted Form EC8A",
        paragraphs: [
          "Capture only after the Presiding Officer completes counting, announces the scores publicly, and pastes or displays the signed pink/duplicate copy cleanly in daylight. Frame all four corners of the sheet so party acronyms, figures, and polling-unit code stamps are readable.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the difference between Form EC8A and Form EC8B?",
        answer:
          "Form EC8A records results at an individual polling unit. Form EC8B aggregates all polling-unit EC8A totals at the Registration Area (Ward) collation center.",
      },
      {
        question: "Does VoteTrace edit citizen numbers if arithmetic on the paper has a mistake?",
        answer:
          "No. Original citizen-reported figures are preserved separately alongside blind reviewer transcriptions and flagged deterministically rather than silently overwritten.",
      },
      {
        question: "Why does VoteTrace use perceptual hashing (DCT pHash) on uploaded Form EC8A photos?",
        answer:
          "Perceptual hashing detects when the exact same WhatsApp photo is forwarded multiple times and groups duplicates into one witness cluster, preventing fake volume inflation while preserving minority or distinct camera angles.",
      },
    ],
    relatedLinks: [
      { label: "How Citizen Evidence Is Submitted", href: "/submit" },
      { label: "Verify SHA-256 & Merkle Integrity", href: "/integrity" },
      { label: "View Discrepancy Explorer", href: "/discrepancies" },
    ],
  },
  {
    slug: "inec-irev-and-citizen-verification",
    title: "INEC IReV vs. Citizen Form EC8A Documentation: How Collation Audits Work",
    shortTitle: "INEC IReV & Collation Audits",
    description:
      "Understand how citizen-captured polling-unit photographs complement INEC IReV uploads across Ward, LGA, State, and National collation levels using deterministic discrepancy tracking.",
    category: "COLLATION & TRANSPARENCY",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readMinutes: 5,
    keywords: [
      "INEC IReV results 2027 Nigeria",
      "compare citizen tally vs INEC IReV",
      "Nigeria election discrepancy tracker",
      "parallel vote verification Nigeria",
    ],
    sections: [
      {
        heading: "Why Independent Polling-Unit Evidence Complements IReV",
        paragraphs: [
          "INEC's Result Viewing Portal (IReV) enables electronic viewing of uploaded Form EC8A images, yet delays, illegible scans, or collation alterations between Ward (EC8B), LGA (EC8C), and State (EC8D) centers can leave gaps in public trust.",
          "When multiple independent citizens at a polling unit preserve timestamped, SHA-256 hashed photographs at announcement time, observers and citizens gain an immutable baseline to compare against later official uploads.",
        ],
      },
      {
        heading: "How VoteTrace Detects Discrepancies Neutrally",
        paragraphs: [
          "VoteTrace's deterministic reconciliation engine compares corroborated citizen polling-unit evidence against ingested INEC EC8A, EC8B, EC8C, EC8D, and EC8E figures party-by-party.",
        ],
        bullets: [
          "Never Alleges Fraud Automatically: Discrepancy records (DSC-2027-...) publish exact signed party vote deltas and arithmetic checks neutrally.",
          "Completeness-Aware Roll-Ups: Ward and LGA roll-up comparisons state clearly when citizen coverage inside a ward is partial rather than complete.",
          "Appended Investigation Trail: Accredited reviewers and auditors append factual review notes cleanly with zero silent edits.",
        ],
      },
    ],
    faqs: [
      {
        question: "What happens if two citizens upload different figures for the same polling unit?",
        answer:
          "VoteTrace places differing counts into separate witness clusters marked Conflicting Submissions without deleting either report, allowing blind human reviewers and the public to inspect every primary photo side-by-side.",
      },
      {
        question: "Does VoteTrace call or project winners from corroborated polling units?",
        answer:
          "Never. VoteTrace Nigeria strictly reports evidence coverage and verified deltas without projecting winners.",
      },
      {
        question: "Can journalists and election observer missions query discrepancy data via API?",
        answer:
          "Yes. Public read endpoints and accredited Partner situation rooms on /partners provide equal-access structured data across all 22 political parties.",
      },
    ],
    relatedLinks: [
      { label: "Inspect Live Discrepancy Explorer", href: "/discrepancies" },
      { label: "Observer, CSO & Party Situation Room", href: "/partners" },
      { label: "National Coverage Dashboard", href: "/dashboard" },
    ],
  },
  {
    slug: "nigeria-2027-general-elections-guide",
    title: "2027 Nigerian General Elections Guide: Contests, 22 Political Parties & Ballots",
    shortTitle: "2027 Nigerian Elections Overview",
    description:
      "Complete reference for Nigeria's 2027 General Elections: Presidential, 109 Senatorial, 360 House of Representatives, Governorship, and State Assembly contests across 22 INEC political parties.",
    category: "2027 GENERAL ELECTIONS",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readMinutes: 4,
    keywords: [
      "Nigeria 2027 general elections guide",
      "2027 presidential governorship senate elections Nigeria",
      "22 political parties INEC 2027",
      "15128 candidates 2027 Nigeria",
    ],
    sections: [
      {
        heading: "Five Statutory Election Categories Across the Federation",
        paragraphs: [
          "Nigeria's general election cycle spans federal and state executive and legislative seats mapped directly to INEC's constituency delimitation database.",
        ],
        bullets: [
          "Presidential Election (Single National Constituency across 36 States + FCT).",
          "Senate Elections (109 Senatorial Districts nationwide).",
          "House of Representatives Elections (360 Federal Constituencies nationwide).",
          "Governorship Elections (Statewide executive contests in participating states).",
          "State House of Assembly Elections (State constituencies across the federation).",
        ],
      },
      {
        heading: "22 Officially Registered Political Parties & Versioned Candidacies",
        paragraphs: [
          "VoteTrace Nigeria indexes all 22 INEC-registered political parties with official party logos and versioned 2027 candidacy records. Unlike static PDF spreadsheets, versioned records preserve Section 32 substitutions and court-ordered candidate updates without erasing historical audit trails.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many registered political parties are tracked on VoteTrace Nigeria?",
        answer:
          "All 22 officially registered INEC political parties (with verified party emblems and equal-access portal profiles under /parties) are tracked cleanly.",
      },
      {
        question: "How does VoteTrace track court-ordered candidate changes or substitutions?",
        answer:
          "Every candidacy entry preserves version numbers, publication dates, source document references, and substitution links so citizens and observers can verify who is currently eligible on the ballot.",
      },
      {
        question: "How does VoteTrace advance UN Sustainable Development Goal 16?",
        answer:
          "VoteTrace directly advances SDG 16 (Targets 16.1, 16.5, 16.6, 16.7, and 16.10) alongside SDG 10, SDG 17, SDG 9, and SDG 5 by expanding verifiable civic transparency across all 176,846 polling units.",
      },
    ],
    relatedLinks: [
      { label: "View All 22 Political Parties", href: "/parties" },
      { label: "Search 15,128 2027 Candidacies", href: "/candidates" },
      { label: "Explore 2027 Elections by State", href: "/elections" },
    ],
  },
  {
    slug: "evidence-act-section-84-election-proof",
    title: "Evidence Act Section 84 & Cryptographic Verification of Election Evidence",
    shortTitle: "Evidence Act s.84 Digital Proof Guide",
    description:
      "How client-side SHA-256 hashing, hourly RFC 6962 Merkle roots, FreeTSA RFC 3161 timestamps, and NDPA 2023 privacy protections align digital election evidence with Nigerian legal standards.",
    category: "DIGITAL FORENSICS & PRIVACY",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readMinutes: 5,
    keywords: [
      "Evidence Act Section 84 digital election proof Nigeria",
      "SHA-256 election evidence Nigeria",
      "RFC 6962 Merkle root election verification",
      "NDPA 2023 citizen observer privacy",
    ],
    sections: [
      {
        heading: "Why Digital Election Evidence Must Prove Integrity & Chain of Custody",
        paragraphs: [
          "Under Section 84 of Nigeria's Evidence Act, electronic documents submitted in legal or tribunal proceedings require clear proof of computer-system integrity, reliable storage, and unbroken chain of custody.",
          "Ordinary screenshots circulating on social media lose metadata, lack cryptographic timestamps, and cannot prove whether numbers were edited days after polls closed.",
        ],
      },
      {
        heading: "Four Cryptographic Safeguards Built Into Every VoteTrace Bundle",
        paragraphs: [
          "Every corroborated polling-unit package and downloadable Evidence Bundle JSON on VoteTrace includes verifiable mathematical proofs that anyone can check offline in their browser on /integrity.",
        ],
        bullets: [
          "Client-Side SHA-256 Digest: Computed inside the citizen's browser before upload so post-capture alteration invalidates the receipt immediately.",
          "Hourly RFC 6962 Merkle Tree Roots: Batched append-only ledger hashes anchored to off-account Cloudflare Workers storage.",
          "FreeTSA RFC 3161 Trusted Timestamps: Independent cryptographic proof that the evidence hash existed before a specific UTC timestamp.",
          "NDPA 2023 Citizen Safety Guards: Public images strip camera EXIF headers, public exports contain zero PII, and encrypted GPS signals auto-purge after 90 days unless placed on Legal Hold.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does downloading an Evidence Bundle expose who took the polling-unit photograph?",
        answer:
          "No. Under Nigeria Data Protection Act (NDPA 2023) privacy-by-design rules, public verification bundles strip EXIF device metadata and contain zero reporter PII.",
      },
      {
        question: "Can lawyers or observers verify a VoteTrace bundle offline without trusting VoteTrace servers?",
        answer:
          "Yes. Visit /integrity to drop or paste any downloaded Evidence Bundle JSON and recompute SHA-256 and Merkle inclusion proofs deterministically right inside your browser.",
      },
      {
        question: "Does VoteTrace use AI to inspect or alter uploaded Form EC8A photos?",
        answer:
          "No. Zero generative AI touches image bytes, OCR figures, or cryptographic verification hashes.",
      },
    ],
    relatedLinks: [
      { label: "Open Offline Bundle Verifier", href: "/integrity" },
      { label: "Read NDPA Privacy Policy", href: "/privacy" },
      { label: "View Discrepancy Records", href: "/discrepancies" },
    ],
  },
];

export function getCivicGuideBySlug(slug: string): CivicGuide | undefined {
  return CIVIC_GUIDES.find((g) => g.slug === slug);
}
