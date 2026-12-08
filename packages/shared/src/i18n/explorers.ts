import type { SupportedLocale } from "./types.ts";

export interface ExplorerStrings {
  pollingUnitsEyebrow: string;
  pollingUnitsTitle: string;
  pollingUnitsDescTemplate: string;
  puSearchTitle: string;
  puSearchLabel: string;
  puSearchPlaceholder: string;
  puZoneLabel: string;
  puZoneAll: string;
  puStateLabel: string;
  puStateAll: string;
  puLgaLabel: string;
  puLgaAll: string;
  puWardLabel: string;
  puWardAll: string;
  puCountBanner: string;
  puEmptyTitle: string;
  puVotersLabel: string;
  partiesEyebrow: string;
  partiesTitle: string;
  partiesDesc: string;
  partiesEst: string;
  partiesHq: string;
  candidatesEyebrow: string;
  candidatesTitle: string;
  candidatesDesc: string;
  candTemplatesHeading: string;
  candPartiesInContest: string;
  candSheetBandTemplate: string;
  candRecordsHeading: string;
  candVersionPrefix: string;
  candRunningMate: string;
  candAuditNote: string;
  candPublishedPrefix: string;
  candOfficialSource: string;
  discrepanciesEyebrow: string;
  discrepanciesTitle: string;
  discrepanciesDesc: string;
  discTotalRecords: string;
  discOpenReview: string;
  discEscalated: string;
  discExplainedClosed: string;
  discFilterHeading: string;
  discAllElections: string;
  discAllStates: string;
  discAllTiers: string;
  discAllStatuses: string;
  discAllCategories: string;
  discEmptyTitle: string;
  discPanelTitle: string;
  discPanelAppendOnly: string;
  discPanelNote: string;
  discPanelStatusLabel: string;
  discPanelRationaleLabel: string;
  discPanelRationalePlaceholder: string;
  discPanelSubmitBtn: string;
  assistantEyebrow: string;
  assistantTitle: string;
  assistantDesc: string;
  assistantConsoleTitle: string;
  assistantCharsLabel: string;
  assistantScopeAllStates: string;
  assistantScopeAllElections: string;
  assistantInputPlaceholder: string;
  assistantRunBtn: string;
  assistantRunningBtn: string;
  assistantSamplesLabel: string;
  integrityHeading: string;
  integritySubheading: string;
  offlineVerifierTitle: string;
  locationPrivacyShort: string;
  intKpiChain: string;
  intKpiLatestRoot: string;
  intKpiRfc3161: string;
  intKpiHolds: string;
  intTableHeading: string;
  intVerifierDropHint: string;
  intLegalHoldsHeading: string;
}

export const EXPLORER_STRINGS: Record<SupportedLocale, ExplorerStrings> = {
  en: {
    pollingUnitsEyebrow: "ELECTORAL GEOGRAPHY HIERARCHY",
    pollingUnitsTitle: "NATIONAL POLLING-UNIT REGISTER",
    pollingUnitsDescTemplate:
      "Navigate Nigeria's five-tier electoral structure across 36 States + FCT, {lgas} LGAs, {wards} Wards, and {pus} Polling Units.",
    puSearchTitle: "Search Polling Units & Delimitation Codes",
    puSearchLabel:
      "SEARCH BY OFFICIAL INEC CODE (E.G. 24-08-05-012 OR 24/08/05/001), POLLING UNIT NAME, WARD, OR LGA",
    puSearchPlaceholder:
      "Type '24-08-05-012', 'Falomo', 'Wuse', 'Kano Municipal', 'Rumuokwuta'...",
    puZoneLabel: "GEOPOLITICAL ZONE",
    puZoneAll: "All 6 Zones (National)",
    puStateLabel: "STATE / FCT",
    puStateAll: "All 37 States + FCT",
    puLgaLabel: "LOCAL GOVERNMENT",
    puLgaAll: "All LGAs",
    puWardLabel: "WARD / REGISTRATION AREA",
    puWardAll: "All Wards",
    puCountBanner: "MATCHING POLLING UNITS: {showing} OF {total}",
    puEmptyTitle: "No polling units match your search filter.",
    puVotersLabel: "REGISTERED VOTERS",
    partiesEyebrow: "NON-PARTISAN PARTY REGISTER",
    partiesTitle: "REGISTERED POLITICAL PARTIES",
    partiesDesc:
      "Official directory of political parties recognized by INEC. Per VoteTrace neutrality rules, every party is rendered with identical neutral framing and zero partisan color bias.",
    partiesEst: "EST.",
    partiesHq: "HQ:",
    candidatesEyebrow: "VERSIONED CANDIDACIES & TEMPLATES",
    candidatesTitle: "2027 ELECTIONS & CANDIDATES",
    candidatesDesc:
      "Candidate records are versioned non-destructively: withdrawals, substitutions, and court-ordered updates append new versions rather than overwriting history.",
    candTemplatesHeading: "CONFIGURED ELECTION CATEGORIES & FORM EC8A SCHEMAS",
    candPartiesInContest: "PARTICIPATING PARTIES IN CONTEST:",
    candSheetBandTemplate:
      "Sheet Band: {band} · {count} EC8A summary lines + deterministic Electoral Act check.",
    candRecordsHeading: "PUBLISHED CANDIDACY RECORDS",
    candVersionPrefix: "VERSION V",
    candRunningMate: "Running Mate:",
    candAuditNote: "Audit Note:",
    candPublishedPrefix: "PUBLISHED:",
    candOfficialSource: "OFFICIAL SOURCE",
    discrepanciesEyebrow: "OFFICIAL COLLATION RECONCILIATION",
    discrepanciesTitle: "PUBLIC DISCREPANCY EXPLORER",
    discrepanciesDesc:
      "Factual, neutral comparisons between corroborated citizen Form EC8A evidence and published INEC records for public and legal scrutiny.",
    discTotalRecords: "TOTAL LOGGED RECORDS",
    discOpenReview: "OPEN / IN REVIEW",
    discEscalated: "ESCALATED",
    discExplainedClosed: "EXPLAINED / CLOSED",
    discFilterHeading: "FILTER DISCREPANCY LEDGER",
    discAllElections: "ALL ELECTIONS",
    discAllStates: "ALL 36 STATES + FCT",
    discAllTiers: "ALL TIERS",
    discAllStatuses: "ALL REVIEW STATUSES",
    discAllCategories: "ALL CATEGORIES",
    discEmptyTitle: "No discrepancy dossiers match the active filters.",
    discPanelTitle: "RBAC DISCREPANCY INVESTIGATION PANEL",
    discPanelAppendOnly: "APPEND-ONLY AUDIT TRAIL",
    discPanelNote:
      "Numerical snapshots on this report are permanently frozen. Submitting appends a timestamped, role-attributed entry to the public investigation history.",
    discPanelStatusLabel: "NEXT REVIEW STATUS",
    discPanelRationaleLabel: "NEUTRAL FACTUAL RATIONALE (MIN 20 CHARACTERS)",
    discPanelRationalePlaceholder:
      "Cite document hashes, amended EC8A/EC8B version numbers, or verification findings objectively...",
    discPanelSubmitBtn: "APPEND INVESTIGATION ENTRY",
    assistantEyebrow: "GROUNDED CIVIC ANALYTICS",
    assistantTitle: "ELECTION DATA ASSISTANT",
    assistantDesc:
      "Ask factual questions about polling-unit coverage, party tallies, or official discrepancies. Every answer cites live database records.",
    assistantConsoleTitle: "DETERMINISTIC SQL-GROUNDED CIVIC QUERY CONSOLE",
    assistantCharsLabel: "CHARS",
    assistantScopeAllStates: "SCOPE: ALL 36 STATES + FCT",
    assistantScopeAllElections: "SCOPE: ALL 2027 ELECTIONS",
    assistantInputPlaceholder:
      "Ask about polling-unit coverage, 2027 candidates, conflicting PUs, or INEC discrepancies...",
    assistantRunBtn: "RUN GROUNDED QUERY",
    assistantRunningBtn: "QUERYING...",
    assistantSamplesLabel: "SAMPLE CIVIC QUERIES & GUARDRAIL TEST",
    integrityHeading: "CRYPTOGRAPHIC INTEGRITY & GOVERNANCE",
    integritySubheading:
      "Independent audit-chain health, RFC 6962 Merkle checkpoints, RFC 3161 timestamps, legal holds, and offline Evidence Package verification.",
    offlineVerifierTitle: "OFFLINE EVIDENCE BUNDLE & MERKLE VERIFIER",
    locationPrivacyShort:
      "Optional GPS coordinates are encrypted, never shown publicly, and automatically purged 90 days after the election unless under legal hold.",
    intKpiChain: "HASH-CHAIN HEALTH",
    intKpiLatestRoot: "LATEST MERKLE CHECKPOINT",
    intKpiRfc3161: "RFC 3161 TIMESTAMPING",
    intKpiHolds: "ACTIVE LEGAL HOLDS",
    intTableHeading: "HOURLY CRYPTOGRAPHIC MERKLE CHECKPOINTS",
    intVerifierDropHint:
      "Drop or select any downloaded VoteTrace Evidence Package JSON file to verify every SHA-256 hash offline in your browser.",
    intLegalHoldsHeading: "TRIBUNAL & COURT LEGAL HOLDS (90-DAY PURGE OVERRIDE)",
  },
  ha: {
    pollingUnitsEyebrow: "TSARIN WURAREN ZAƁE",
    pollingUnitsTitle: "RAJISTAR RUMFUNAN ZAƁE TA ƘASA",
    pollingUnitsDescTemplate:
      "Bincika tsarin zaɓen Najeriya mai matakai biyar a Jihohi 36 + FCT, Ƙananan Hukumomi {lgas}, Gundumomi {wards}, da Rumfunan Zaɓe {pus}.",
    puSearchTitle: "Nemo Rumfunan Zaɓe da Lambobin INEC",
    puSearchLabel:
      "NEMO DA LAMBAR INEC (MISALI 24-08-05-012), SUNAN RUMFA, GUNDUMA, KO ƘARAMAR HUKUMA",
    puSearchPlaceholder:
      "Rubuta '24-08-05-012', 'Falomo', 'Wuse', 'Kano Municipal', 'Rumuokwuta'...",
    puZoneLabel: "YANKIN SIYASA",
    puZoneAll: "Dukkan Yankuna 6 (Ƙasa)",
    puStateLabel: "JIHA / FCT",
    puStateAll: "Dukkan Jihohi 36 + FCT",
    puLgaLabel: "ƘARAMAR HUKUMA",
    puLgaAll: "Dukkan Ƙananan Hukumomi",
    puWardLabel: "GUNDUMA / WARD",
    puWardAll: "Dukkan Gundumomi",
    puCountBanner: "RUMFUNAN DA SUKA DACE: {showing} CIKIN {total}",
    puEmptyTitle: "Babu rumfar zaɓe da ta dace da bincikenka.",
    puVotersLabel: "MASU KAƊA ƘURI'A MASU RAJISTA",
    partiesEyebrow: "RAJISTAR JAM'IYYU MARA BANBANCI",
    partiesTitle: "JAM'IYYUN SIYASA MASU RAJISTA",
    partiesDesc:
      "Jerin jam'iyyun siyasa da Hukumar INEC ta amince da su. Bisa ƙa'idar rashin nuna banbanci, an nuna kowace jam'iyya daidai wa daida.",
    partiesEst: "AN KAFA",
    partiesHq: "HEDKWATA:",
    candidatesEyebrow: "'YAN TAKARA DA TAKARDUN ZAƁE",
    candidatesTitle: "ZAƁEN 2027 DA 'YAN TAKARA",
    candidatesDesc:
      "Ana adana tarihin 'yan takara ba tare da goge tsohon bayani ba: idan aka canza ko kotu ta bayar da umarni, ana ƙara sabon sigar ne.",
    candTemplatesHeading: "NAU'O'IN ZAƁE DA TSARIN FORM EC8A",
    candPartiesInContest: "JAM'IYYUN DA KE TAKARA:",
    candSheetBandTemplate:
      "Launin Takarda: {band} · Layukan jimilla {count} na EC8A + binciken Dokar Zaɓe.",
    candRecordsHeading: "JERIN 'YAN TAKARAR DA AKA WALLAFA",
    candVersionPrefix: "SIGA V",
    candRunningMate: "Mataimaki:",
    candAuditNote: "Bayanan Bincike:",
    candPublishedPrefix: "RANAR WALLAFA:",
    candOfficialSource: "TUSHEN HUKUMA",
    discrepanciesEyebrow: "KWATANTA SAKAMAKON HUKUMA",
    discrepanciesTitle: "MAI DUBA BAMBANCE-BAMBANCE",
    discrepanciesDesc:
      "Kwatanta gaskiya tsakanin shaidar Form EC8A ta jama'a da sakamakon INEC domin binciken jama'a da na shari'a.",
    discTotalRecords: "JIMILLAR RAHOTANNI",
    discOpenReview: "BUƊE / ANA BINCIKE",
    discEscalated: "AN ƊAGA MATAKI",
    discExplainedClosed: "AN BAYYANA / AN RUFE",
    discFilterHeading: "TACE JERIN BAMBANCE-BAMBANCE",
    discAllElections: "DUKKAN ZAƁUKA",
    discAllStates: "DUKKAN JIHOHI 36 + FCT",
    discAllTiers: "DUKKAN MATAKAI",
    discAllStatuses: "DUKKAN MATSAYIN BINCIKE",
    discAllCategories: "DUKKAN NAU'O'I",
    discEmptyTitle: "Babu rahoton bambanci da ya dace da wannan tacewa.",
    discPanelTitle: "SHAFIN BINCIKEN BAMBANCE-BAMBANCE",
    discPanelAppendOnly: "TARIHIN DA BA A CANZAWA",
    discPanelNote:
      "Alƙaluman wannan rahoton an kulle su har abada. Aika wannan bayanin yana ƙara sabon layi mai lokaci a tarihin binciken jama'a.",
    discPanelStatusLabel: "MATSAYI NA GABA",
    discPanelRationaleLabel: "DALILIN GASKIYA (Mafi ƙaranci haruffa 20)",
    discPanelRationalePlaceholder:
      "Rubuta lambobin takardu, sigar EC8A/EC8B, ko sakamakon bincike cikin adalci...",
    discPanelSubmitBtn: "ƘARA BAYANIN BINCIKE",
    assistantEyebrow: "MATAIMAKIN BAYANAN ZAƁE",
    assistantTitle: "MATAIMAKIN BAYANAN ZAƁE",
    assistantDesc:
      "Yi tambayoyi na gaskiya game da rumfunan zaɓe, alƙaluma, ko bambance-bambance tare da tushen bayanan kai tsaye.",
    assistantConsoleTitle: "NA'URAR TAMBAYAR BAYANAN ZAƁE MAI TUSHE",
    assistantCharsLabel: "HARUFFA",
    assistantScopeAllStates: "YANKI: DUKKAN JIHOHI 36 + FCT",
    assistantScopeAllElections: "ZAƁE: DUKKAN ZAƁUKAN 2027",
    assistantInputPlaceholder:
      "Tambaya game da rumfunan zaɓe, 'yan takarar 2027, ko bambance-bambancen INEC...",
    assistantRunBtn: "AIKA TAMBAYA",
    assistantRunningBtn: "ANA NEMOWA...",
    assistantSamplesLabel: "MISALAN TAMBAYOYI DA KARIYAR ƘA'IDA",
    integrityHeading: "INGANCIN BAYANAI DA TSARON SHAIDA",
    integritySubheading:
      "Tabbatar da jerin bincike, alamomin Merkle RFC 6962, tambarin lokaci RFC 3161, riƙon shari'a, da tantance kundin shaida ba tare da intanet ba.",
    offlineVerifierTitle: "MAI TANTANCE KUNDIN SHAIDA DA MERKLE",
    locationPrivacyShort:
      "Ana ɓoye bayanan GPS na zaɓi, ba a nuna su ga jama'a, kuma ana goge su bayan kwanaki 90 da zaɓe sai dai idan akwai umarnin kotu.",
    intKpiChain: "LAFIYAR JERIN HASH",
    intKpiLatestRoot: "ALAMAR MERKLE TA ƘARSHE",
    intKpiRfc3161: "TAMBARIN LOKACI RFC 3161",
    intKpiHolds: "RIƘON SHARI'A MASU AIKI",
    intTableHeading: "ALAMOMIN MERKLE NA KOWACE SA'A",
    intVerifierDropHint:
      "Zaɓi kowane fayil ɗin VoteTrace Evidence Package JSON da ka sauke don tabbatar da lambar SHA-256 ba tare da intanet ba.",
    intLegalHoldsHeading: "UMARNIN RIƘON SHARI'A NA KOTU",
  },
  yo: {
    pollingUnitsEyebrow: "ÈTÒ ÀWỌN ÌBÙDÓ ÌDÌBÒ",
    pollingUnitsTitle: "ÌWÉ ÀKỌSÍLẸ̀ ÌBÙDÓ ÌDÌBÒ ORÍLẸ̀-ÈDÈ",
    pollingUnitsDescTemplate:
      "Ṣàwárí ètò ìdìbò Nàìjíríà onípèlè márùn-ún káàkiri Ìpínlẹ̀ 36 + FCT, Ìjọba Ìbílẹ̀ {lgas}, Àgbègbè {wards}, àti Ìbùdó Ìdìbò {pus}.",
    puSearchTitle: "Wá Àwọn Ìbùdó Ìdìbò àti Kóòdù INEC",
    puSearchLabel:
      "WÁ NÍPASẸ̀ KÓÒDÙ INEC (FÚN ÀPẸẸRẸ 24-08-05-012), ORÚKỌ ÌBÙDÓ, ÀGBÈGBÈ, TÀBÍ ÌJỌBA ÌBÍLẸ̀",
    puSearchPlaceholder:
      "Kọ '24-08-05-012', 'Falomo', 'Wuse', 'Kano Municipal', 'Rumuokwuta'...",
    puZoneLabel: "AGBÈGBÈ ÌṢÈJỌBA",
    puZoneAll: "Gbogbo Agbègbè 6 (Orílẹ̀-èdè)",
    puStateLabel: "ÌPÍNLẸ̀ / FCT",
    puStateAll: "Gbogbo Ìpínlẹ̀ 36 + FCT",
    puLgaLabel: "ÌJỌBA ÌBÍLẸ̀",
    puLgaAll: "Gbogbo Ìjọba Ìbílẹ̀",
    puWardLabel: "ÀGBÈGBÈ / WARD",
    puWardAll: "Gbogbo Àgbègbè",
    puCountBanner: "ÀWỌN ÌBÙDÓ TÓ BÁ ÀṢÀÀYÀN MU: {showing} NÍNÚ {total}",
    puEmptyTitle: "Kò sí ìbùdó ìdìbò tó bá ìwádìí rẹ mu.",
    puVotersLabel: "ÀWỌN OLÙDÌBÒ TÍ A FORÚKỌSÍLẸ̀",
    partiesEyebrow: "ÀKỌSÍLẸ̀ ÀWỌN ẸGBẸ́ ÒṢÈLÚ",
    partiesTitle: "ÀWỌN ẸGBẸ́ ÒṢÈLÚ TÍ A FORÚKỌSÍLẸ̀",
    partiesDesc:
      "Àtòkọ àwọn ẹgbẹ́ òṣèlú tí Àjọ INEC fọwọ́ sí. Lábẹ́ òfin àìlàìṣoju VoteTrace, gbogbo ẹgbẹ́ ni a gbé kalẹ̀ lọ́nà kan náà.",
    partiesEst: "ÌDÁSILẸ̀",
    partiesHq: "OLÚ-ILÉ:",
    candidatesEyebrow: "ÀWỌN OLÙDÍJE ÀTI ÌWÉ ÌDÌBÒ",
    candidatesTitle: "ÌDÌBÒ 2027 ÀTI ÀWỌN OLÙDÍJE",
    candidatesDesc:
      "A ń tọ́jú àkọsílẹ̀ àwọn olùdíje láìpa ìtàn rẹ́: ìyọkúrò tàbí àṣẹ ilé-ẹjọ́ ń fi ẹ̀dà tuntun kún un ni.",
    candTemplatesHeading: "ÌSỌ̀RÍ ÌDÌBÒ ÀTI ÀPẸẸRẸ FORM EC8A",
    candPartiesInContest: "ÀWỌN ẸGBẸ́ TÓ Ń DÍJE:",
    candSheetBandTemplate:
      "Àwọ̀ Ìwé: {band} · Ìlà àkópọ̀ EC8A {count} + àyẹ̀wò Òfin Ìdìbò.",
    candRecordsHeading: "ÀWỌN ÀKỌSÍLẸ̀ OLÙDÍJE TÍ A TẸ̀ JÁDE",
    candVersionPrefix: "Ẹ̀DÀ V",
    candRunningMate: "Igbákejì:",
    candAuditNote: "Àkíyèsí Àyẹ̀wò:",
    candPublishedPrefix: "ỌJỌ́ ÌTẸ̀JÁDE:",
    candOfficialSource: "ORÍSUN INEC",
    discrepanciesEyebrow: "ÌFIWÉRA ÈSÌ INEC",
    discrepanciesTitle: "OLÙṢÀWÁRÍ ÌYÀTỌ̀ ÈSÌ",
    discrepanciesDesc:
      "Ìfiwéra òtítọ́ láàárín ẹ̀rí Form EC8A àwọn aráàlú àti èsì tí INEC tẹ̀ jáde fún àyẹ̀wò gbogbo ènìyàn.",
    discTotalRecords: "ÀPAPỌ̀ ÀKỌSÍLẸ̀",
    discOpenReview: "ṢÍṢÍ / LÁBẸ́ ÀYẸ̀WÒ",
    discEscalated: "A GBÉ E SÓKÈ",
    discExplainedClosed: "A ṢÀLÀYÉ / A TI TÌ Í",
    discFilterHeading: "YÀN NÍNÚ ÀKỌSÍLẸ̀ ÌYÀTỌ̀",
    discAllElections: "GBOGBO ÌDÌBÒ",
    discAllStates: "GBOGBO ÌPÍNLẸ̀ 36 + FCT",
    discAllTiers: "GBOGBO ÌPÈLÈ",
    discAllStatuses: "GBOGBO IPÒ ÀYẸ̀WÒ",
    discAllCategories: "GBOGBO ÌSỌ̀RÍ",
    discEmptyTitle: "Kò sí àkọsílẹ̀ ìyàtọ̀ tó bá àṣàyàn yìí mu.",
    discPanelTitle: "PÁTÁKÓ ÌWÁDÌÍ ÌYÀTỌ̀ ÈSÌ",
    discPanelAppendOnly: "ÌTÀN TÍ KÒ ṢE É PA RẸ́",
    discPanelNote:
      "Àwọn nọ́ńbà orí ìròyìn yìí ti wà ní ìpamọ́ títí láé. Ìfìránṣẹ́ yìí ń fi àkíyèsí tuntun kún ìtàn ìwádìí gbogbogbò.",
    discPanelStatusLabel: "IPÒ ÀYẸ̀WÒ TÓ KÀN",
    discPanelRationaleLabel: "ÀLÀYÉ ÒTÍTỌ́ (Ó KÉRÉ JÙ LẸ́TÀ 20)",
    discPanelRationalePlaceholder:
      "Tọ́ka sí àwọn kóòdù ìwé, nọ́ńbà EC8A/EC8B, tàbí àbájáde àyẹ̀wò lọ́nà àìlàìṣoju...",
    discPanelSubmitBtn: "FI ÀKÍYÈSÍ ÌWÁDÌÍ KÚN UN",
    assistantEyebrow: "OLÙRÀNLỌ́WỌ́ DÁTÀ ÌDÌBÒ",
    assistantTitle: "OLÙRÀNLỌ́WỌ́ DÁTÀ ÌDÌBÒ",
    assistantDesc:
      "Béèrè àwọn ìbéèrè òtítọ́ nípa ìbùdó ìdìbò, nọ́ńbà ẹgbẹ́, tàbí ìyàtọ̀ èsì pẹ̀lú ẹ̀rí láti inú ibi ìpamọ́ dátà.",
    assistantConsoleTitle: "PÁTÁKÓ ÌBÉÈRÈ DÁTÀ ÌDÌBÒ",
    assistantCharsLabel: "LẸ́TÀ",
    assistantScopeAllStates: "AGBÈGBÈ: GBOGBO ÌPÍNLẸ̀ 36 + FCT",
    assistantScopeAllElections: "ÌDÌBÒ: GBOGBO ÌDÌBÒ 2027",
    assistantInputPlaceholder:
      "Béèrè nípa ìbùdó ìdìbò, olùdíje 2027, ìbùdó ìyàtọ̀, tàbí èsì INEC...",
    assistantRunBtn: "BÉÈRÈ LỌ́WỌ́ DÁTÀ",
    assistantRunningBtn: "Ń WÁ ÀBÁJÁDE...",
    assistantSamplesLabel: "ÀWỌN ÀPẸẸRẸ ÌBÉÈRÈ ÀTI ÀÀBÒ ÒFIN",
    integrityHeading: "ÒTÍTỌ́ Ẹ̀RÍ ÀTI ÌṢÀKÓSO ÀÀBÒ",
    integritySubheading:
      "Àyẹ̀wò ẹ̀wọ̀n ìgbasílẹ̀, àmì Merkle RFC 6962, àmì àkókò RFC 3161, ìdádúró òfin, àti ìdánilójú àpò ẹ̀rí láì lo orí ẹ̀rọ ayélujára.",
    offlineVerifierTitle: "OLÙDÁNILÓJÚ ÀPÒ Ẹ̀RÍ ÀTI MERKLE",
    locationPrivacyShort:
      "A ń fi ààbò bo ipò GPS tí o bá yàn, kò ní hàn sí gbogbo ènìyàn, a ó sì pa á rẹ́ lẹ́yìn ọjọ́ 90 ìdìbò àyàfi tí ìdádúró òfin bá wà.",
    intKpiChain: "ÌLERA Ẹ̀WỌN Ẹ̀RÍ",
    intKpiLatestRoot: "ÀMÌ MERKLE TUNTUN",
    intKpiRfc3161: "ÀMÌ ÀKÓKÒ RFC 3161",
    intKpiHolds: "ÌDÁDÚRÓ ÒFIN LỌ́WỌ́LỌ́WỌ́",
    intTableHeading: "ÀMÌ MERKLE WÁKÀTÍ-WÁKÀTÍ",
    intVerifierDropHint:
      "Yan fáìlì VoteTrace Evidence Package JSON èyíkéyìí láti ṣàyẹ̀wò gbogbo SHA-256 láìsí ìkànnì ayélujára.",
    intLegalHoldsHeading: "ÌDÁDÚRÓ ÒFIN ILÉ-ẸJỌ́",
  },
  ig: {
    pollingUnitsEyebrow: "USORO EBE NTỤLI AKA",
    pollingUnitsTitle: "NDEKỌ EBE NTỤLI AKA NKE MBA",
    pollingUnitsDescTemplate:
      "Chọgharịa usoro ntụli aka Naịjirịa dị nkebi ise n'ofe Steeti 36 + FCT, Ọkpụrụ Ọchịchị {lgas}, Ogbe {wards}, na Ebe Ntụli Aka {pus}.",
    puSearchTitle: "Chọọ Ebe Ntụli Aka na Koodu INEC",
    puSearchLabel:
      "CHỌỌ SITE NA KOODU INEC (DỊKA 24-08-05-012), AHA EBE, OGBE, MA Ọ BỤ ỌKPỤRỤ ỌCHỊCHỊ",
    puSearchPlaceholder:
      "Pịnye '24-08-05-012', 'Falomo', 'Wuse', 'Kano Municipal', 'Rumuokwuta'...",
    puZoneLabel: "MPAGHARA MBA",
    puZoneAll: "Mpaghara 6 Niile (Mba)",
    puStateLabel: "STEETI / FCT",
    puStateAll: "Steeti 36 Niile + FCT",
    puLgaLabel: "ỌKPỤRỤ ỌCHỊCHỊ",
    puLgaAll: "Ọkpụrụ Ọchịchị Niile",
    puWardLabel: "OGBE / WARD",
    puWardAll: "Ogbe Niile",
    puCountBanner: "EBE NTỤLI AKA DAKỌRỌ: {showing} N'IME {total}",
    puEmptyTitle: "Enweghị ebe ntụli aka dakọrọ nchọta gị.",
    puVotersLabel: "NDỊ DEBANYERE AHA NTỤLI AKA",
    partiesEyebrow: "NDEKỌ ÒTÙ NDỌRỌNDỌRỌ",
    partiesTitle: "ÒTÙ NDỌRỌNDỌRỌ E DEBANYERE AHA",
    partiesDesc:
      "Ndepụta òtù ndọrọndọrọ ọchịchị INEC nabatara. Dịka iwu enweghị mmasị si dị, e gosipụtara òtù ọ bụla n'otu ụzọ ahụ.",
    partiesEst: "E HIWERE",
    partiesHq: "ISI ỤLỌ ỌRỤ:",
    candidatesEyebrow: "NDỊ NA-AZỌ ỌKWA NA AKWỤKWỌ NTỤLI AKA",
    candidatesTitle: "NTỤLI AKA 2027 NA NDỊ NA-AZỌ ỌKWA",
    candidatesDesc:
      "A na-echekwa ndekọ ndị na-azọ ọkwa n'ehichapụghị akụkọ mbụ: mgbanwe ma ọ bụ iwu ụlọ ikpe na-etinye nsụgharị ọhụrụ.",
    candTemplatesHeading: "ỤDỊ NTỤLI AKA NA USORO FORM EC8A",
    candPartiesInContest: "ÒTÙ NDỊ NA-AZỌ ỌKWA:",
    candSheetBandTemplate:
      "Ụcha Akwụkwọ: {band} · Ahịrị nchịkọta EC8A {count} + nyocha Iwu Ntụli Aka.",
    candRecordsHeading: "NDEKỌ NDỊ NA-AZỌ ỌKWA E BIPỤTARA",
    candVersionPrefix: "NSỤGHARỊ V",
    candRunningMate: "Onye Nkwado:",
    candAuditNote: "Ndetu Nnyocha:",
    candPublishedPrefix: "ỤBỌCHỊ MBIPỤTA:",
    candOfficialSource: "ISIMBIDO INEC",
    discrepanciesEyebrow: "NTỤLE NCHỊKỌTA INEC",
    discrepanciesTitle: "NCHỌTA NDỊCHE NSONAAZỤ",
    discrepanciesDesc:
      "Ntụle eziokwu n'etiti ihe àkàebe Form EC8A ndị obodo na ndekọ INEC bipụtara maka nnyocha ọha na iwu.",
    discTotalRecords: "NDEKỌ NIILE E DEBARA",
    discOpenReview: "MEGERE / NLEBA ANYA",
    discEscalated: "E BULIRI ELU",
    discExplainedClosed: "A KỌWARA / E MECHIRI",
    discFilterHeading: "HỌỌRỌ N'IME NDEKỌ NDỊCHE",
    discAllElections: "NTỤLI AKA NIILE",
    discAllStates: "STEETI 36 NIILE + FCT",
    discAllTiers: "ỌKWA NIILE",
    discAllStatuses: "ỌNỌDỤ NNYOCHA NIILE",
    discAllCategories: "ỤDỊ NIILE",
    discEmptyTitle: "Enweghị ndekọ ndịche dakọrọ nhọrọ ndị a.",
    discPanelTitle: "OGBO NNYOCHA NDỊCHE NSONAAZỤ",
    discPanelAppendOnly: "NDEKỌ A NAGHỊ EHICHAPỤ",
    discPanelNote:
      "Ọnụ ọgụgụ dị na ndekọ a akpọchiela kpamkpam. Izipu ya na-agbakwụnye ndekọ ọhụrụ nwere oge n'akụkọ nnyocha ọha.",
    discPanelStatusLabel: "ỌNỌDỤ NNYOCHA ỌZỌ",
    discPanelRationaleLabel: "NKỌWA EZIOKWU (PEKATA MPE MKPỤRỤEDEMEDE 20)",
    discPanelRationalePlaceholder:
      "Kpọtụrụ koodu akwụkwọ, nsụgharị EC8A/EC8B, ma ọ bụ ihe e chọpụtara n'egbughị ikpe...",
    discPanelSubmitBtn: "TINYE NDEKỌ NNYOCHA",
    assistantEyebrow: "ONYE ENYEMAKA DATA NTỤLI AKA",
    assistantTitle: "ONYE ENYEMAKA DATA NTỤLI AKA",
    assistantDesc:
      "Jụọ ajụjụ eziokwu gbasara ebe ntụli aka, ọnụ ọgụgụ òtù, ma ọ bụ ndịche nsonaazụ nke nwere ihe àkàebe ndekọ.",
    assistantConsoleTitle: "OGBO AJỤJỤ DATA NTỤLI AKA",
    assistantCharsLabel: "MKPỤRỤ",
    assistantScopeAllStates: "MPAGHARA: STEETI 36 NIILE + FCT",
    assistantScopeAllElections: "NTỤLI AKA: NTỤLI AKA 2027 NIILE",
    assistantInputPlaceholder:
      "Jụọ maka ebe ntụli aka, ndị na-azọ ọkwa 2027, ma ọ bụ ndịche INEC...",
    assistantRunBtn: "ZIGA AJỤJỤ",
    assistantRunningBtn: "NA-ACHỌ...",
    assistantSamplesLabel: "OMUMA ATỤ AJỤJỤ NA NCHEKWA IWU",
    integrityHeading: "NCHEBE IHE ÀKÀEBE NA IWU",
    integritySubheading:
      "Nnyocha usoro ndekọ, akara Merkle RFC 6962, akara oge RFC 3161, njide iwu, na nkwenye ngwugwu ihe àkàebe n'enweghị intanetị.",
    offlineVerifierTitle: "ONYE NNYOCHA NGWUGWU IHE ÀKÀEBE NA MERKLE",
    locationPrivacyShort:
      "A na-ezochi ebe GPS nhọrọ, a naghị egosi ya ọha, a ga-ehichapụkwa ya mgbe ụbọchị 90 gasịrị ma ọ bụrụ na enweghị njide iwu.",
    intKpiChain: "AHỤIKE USORO HASH",
    intKpiLatestRoot: "AKARA MERKLE KACHASỊ OHỤRỤ",
    intKpiRfc3161: "AKARA OGE RFC 3161",
    intKpiHolds: "NJIDE IWU NA-ARỤ ỌRỤ",
    intTableHeading: "AKARA MERKLE NKE ELEKERE Ọ BỤLA",
    intVerifierDropHint:
      "Họrọ faịlụ VoteTrace Evidence Package JSON ọ bụla iji nyochaa SHA-256 niile n'enweghị intanetị.",
    intLegalHoldsHeading: "NJIDE IWU NKE ỤLỌ IKPE",
  },
  pcm: {
    pollingUnitsEyebrow: "ELECTION LOCATION REGISTER",
    pollingUnitsTitle: "NATIONAL POLLING-UNIT REGISTER",
    pollingUnitsDescTemplate:
      "Check Nigeria 5-level election layout across 36 States + FCT, {lgas} LGAs, {wards} Wards, and {pus} Polling Units.",
    puSearchTitle: "Search Polling Units & INEC Codes",
    puSearchLabel:
      "SEARCH BY INEC CODE (E.G. 24-08-05-012 OR 24/08/05/001), POLLING UNIT NAME, WARD, OR LGA",
    puSearchPlaceholder:
      "Type '24-08-05-012', 'Falomo', 'Wuse', 'Kano Municipal', 'Rumuokwuta'...",
    puZoneLabel: "GEOPOLITICAL ZONE",
    puZoneAll: "All 6 Zones (National)",
    puStateLabel: "STATE / FCT",
    puStateAll: "All 37 States + FCT",
    puLgaLabel: "LOCAL GOVERNMENT",
    puLgaAll: "All LGAs",
    puWardLabel: "WARD / REGISTRATION AREA",
    puWardAll: "All Wards",
    puCountBanner: "MATCHING POLLING UNITS: {showing} OF {total}",
    puEmptyTitle: "No polling unit match your search filter.",
    puVotersLabel: "REGISTERED VOTERS",
    partiesEyebrow: "NON-PARTISAN PARTY LIST",
    partiesTitle: "REGISTERED POLITICAL PARTIES",
    partiesDesc:
      "Official list of political parties wey INEC register. Every party dey show with equal neutral design.",
    partiesEst: "EST.",
    partiesHq: "HQ:",
    candidatesEyebrow: "CANDIDATES & FORM TEMPLATES",
    candidatesTitle: "2027 ELECTIONS & CANDIDATES",
    candidatesDesc:
      "Candidate records dey keep full history: withdrawals, replacements, and court orders add new version instead of wiping old ones.",
    candTemplatesHeading: "ELECTION CATEGORIES & FORM EC8A TEMPLATES",
    candPartiesInContest: "PARTIES WEY DEY CONTEST:",
    candSheetBandTemplate:
      "Sheet Band: {band} · {count} EC8A summary lines + Electoral Act check.",
    candRecordsHeading: "PUBLISHED CANDIDACY RECORDS",
    candVersionPrefix: "VERSION V",
    candRunningMate: "Running Mate:",
    candAuditNote: "Audit Note:",
    candPublishedPrefix: "PUBLISHED:",
    candOfficialSource: "OFFICIAL SOURCE",
    discrepanciesEyebrow: "OFFICIAL COLLATION CHECK",
    discrepanciesTitle: "PUBLIC DIFFERENCE EXPLORER",
    discrepanciesDesc:
      "Plain factual comparison between confirmed citizen Form EC8A evidence and published INEC figures for public review.",
    discTotalRecords: "TOTAL LOGGED RECORDS",
    discOpenReview: "OPEN / IN REVIEW",
    discEscalated: "ESCALATED",
    discExplainedClosed: "EXPLAINED / CLOSED",
    discFilterHeading: "FILTER DIFFERENCE LEDGER",
    discAllElections: "ALL ELECTIONS",
    discAllStates: "ALL 36 STATES + FCT",
    discAllTiers: "ALL TIERS",
    discAllStatuses: "ALL REVIEW STATUSES",
    discAllCategories: "ALL CATEGORIES",
    discEmptyTitle: "No difference record match the current filters.",
    discPanelTitle: "DISCREPANCY INVESTIGATION PANEL",
    discPanelAppendOnly: "PERMANENT AUDIT TRAIL",
    discPanelNote:
      "Figures on this report dey locked forever. Submitting go add timestamped note to public investigation history.",
    discPanelStatusLabel: "NEXT REVIEW STATUS",
    discPanelRationaleLabel: "PLAIN FACTUAL REASON (MIN 20 CHARACTERS)",
    discPanelRationalePlaceholder:
      "Cite document hashes, EC8A/EC8B versions, or factual findings neutrally...",
    discPanelSubmitBtn: "SAVE INVESTIGATION NOTE",
    assistantEyebrow: "FACT-CHECKED ELECTION HELPER",
    assistantTitle: "ELECTION DATA ASSISTANT",
    assistantDesc:
      "Ask straight factual questions about polling-unit coverage, party numbers, or official differences with direct database proof.",
    assistantConsoleTitle: "FACT-CHECKED ELECTION QUERY CONSOLE",
    assistantCharsLabel: "CHARS",
    assistantScopeAllStates: "SCOPE: ALL 36 STATES + FCT",
    assistantScopeAllElections: "SCOPE: ALL 2027 ELECTIONS",
    assistantInputPlaceholder:
      "Ask about polling-unit coverage, 2027 candidates, conflicting PUs, or INEC differences...",
    assistantRunBtn: "ASK QUESTION",
    assistantRunningBtn: "CHECKING...",
    assistantSamplesLabel: "SAMPLE QUESTIONS & GUARDRAIL CHECK",
    integrityHeading: "CRYPTOGRAPHIC INTEGRITY & PROOF CENTER",
    integritySubheading:
      "Check live audit chain health, RFC 6962 Merkle checkpoints, RFC 3161 timestamps, legal holds, and verify any Evidence Package offline.",
    offlineVerifierTitle: "OFFLINE EVIDENCE BUNDLE & MERKLE CHECKER",
    locationPrivacyShort:
      "Optional GPS location dey encrypted, nobody for public fit see am, and system go delete am 90 days after election unless legal hold dey.",
    intKpiChain: "AUDIT CHAIN HEALTH",
    intKpiLatestRoot: "LATEST MERKLE CHECKPOINT",
    intKpiRfc3161: "RFC 3161 TIMESTAMPING",
    intKpiHolds: "ACTIVE LEGAL HOLDS",
    intTableHeading: "HOURLY CRYPTOGRAPHIC MERKLE CHECKPOINTS",
    intVerifierDropHint:
      "Pick any downloaded VoteTrace Evidence Package JSON file to verify all SHA-256 hashes offline inside your browser.",
    intLegalHoldsHeading: "TRIBUNAL & COURT LEGAL HOLDS",
  },
};
