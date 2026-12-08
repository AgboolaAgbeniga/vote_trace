/**
 * VoteTrace Nigeria - Full 5-Language Civic Localization Bundles.
 *
 * Supports all 5 languages aligned with UserProfile.preferredLanguage:
 * English (en), Hausa (ha), Yoruba (yo), Igbo (ig), and Nigerian Pidgin (pcm).
 * Zero runtime imports, strictly erasable TypeScript, zero em-dashes.
 */

export const SUPPORTED_LOCALES = ["en", "ha", "yo", "ig", "pcm"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_DISPLAY_NAMES: Record<SupportedLocale, string> = {
  en: "English",
  ha: "Hausa",
  yo: "Yoruba",
  ig: "Igbo",
  pcm: "Nigerian Pidgin",
};

export interface CivicUiStrings {
  // Navigation & Actions
  navDashboard: string;
  navDiscrepancies: string;
  navAssistant: string;
  navMap: string;
  navPollingUnits: string;
  navParties: string;
  navCandidates: string;
  navIntegrity: string;
  navReview: string;
  navExplore: string;
  navOps: string;
  ctaSubmitResult: string;
  ctaSignIn: string;
  ctaSignUp: string;
  menuCivicTools: string;
  menuInecRegisters: string;
  menuStaffPortals: string;
  menuLiveTools: string;
  menuLanguage: string;

  // Footer & Neutrality
  neutralityBanner: string;
  footerSummary: string;
  footerMandate: string;
  footerPlatformHeading: string;
  footerAccountHeading: string;

  // Homepage Hero & Sections
  heroBadge: string;
  heroSubBadge: string;
  heroEyebrow: string;
  heroHeadlinePart1: string;
  heroHeadlineHighlight: string;
  heroHeadlinePart2: string;
  heroDescription: string;
  heroSearchPlaceholder: string;
  heroSearchButton: string;
  heroBrowseStates: string;
  heroPartiesLink: string;
  heroCandidatesLink: string;
  charterEyebrow: string;
  charterTitle: string;
  charterBullet1: string;
  charterBullet2: string;
  charterBullet3: string;
  bentoPuLabel: string;
  bentoPuSub: string;
  bentoWardsLabel: string;
  bentoFederationLabel: string;
  bentoPartiesLabel: string;
  bentoPartiesSub: string;
  streamEyebrow: string;
  streamTitle: string;
  streamDesc: string;
  capabilitiesEyebrow: string;
  capabilitiesTitle: string;
  capabilitiesLink: string;
  zonesEyebrow: string;
  zonesTitle: string;
  zonesButton: string;
  apiEyebrow: string;
  apiTitle: string;

  // Dashboard & Map
  dashboardEyebrow: string;
  dashboardTitle: string;
  dashboardDesc: string;
  dashboardFilterLabel: string;
  dashboardAllElections: string;
  dashboardOpenMap: string;
  dashboardKpiPus: string;
  dashboardKpiCoverage: string;
  dashboardKpiCorroborated: string;
  dashboardKpiPending: string;
  dashboardKpiConflict: string;
  dashboardStateTableTitle: string;
  dashboardEvidenceStreamTitle: string;
  mapEyebrow: string;
  mapTitle: string;
  mapDesc: string;
  mapToggleBoth: string;
  mapToggleMarkers: string;

  // Explorers & Assistant
  discrepanciesEyebrow: string;
  discrepanciesTitle: string;
  discrepanciesDesc: string;
  assistantEyebrow: string;
  assistantTitle: string;
  assistantDesc: string;
  pollingUnitsEyebrow: string;
  pollingUnitsTitle: string;
  partiesEyebrow: string;
  partiesTitle: string;
  candidatesEyebrow: string;
  candidatesTitle: string;

  // Submit Wizard & Auth
  submitEyebrow: string;
  submitTitle: string;
  submitDesc: string;
  submitStep1: string;
  submitStep2: string;
  submitStep3: string;
  submitStep1Short: string;
  submitStep2Short: string;
  submitStep3Short: string;
  loginEyebrow: string;
  loginTitle: string;
  loginDesc: string;
  registerEyebrow: string;
  registerTitle: string;
  registerDesc: string;
  registerPrivacyTitle: string;
  registerPrivacyDesc: string;

  // Integrity Center
  integrityHeading: string;
  integritySubheading: string;
  offlineVerifierTitle: string;
  locationPrivacyShort: string;
}

export const UI_TRANSLATIONS: Record<SupportedLocale, CivicUiStrings> = {
  en: {
    navDashboard: "DASHBOARD",
    navDiscrepancies: "DISCREPANCIES",
    navAssistant: "ASSISTANT",
    navMap: "MAP",
    navPollingUnits: "POLLING UNITS",
    navParties: "PARTIES",
    navCandidates: "2027 CANDIDATES",
    navIntegrity: "INTEGRITY",
    navReview: "REVIEW",
    navExplore: "EXPLORE",
    navOps: "OPS",
    ctaSubmitResult: "SUBMIT RESULT",
    ctaSignIn: "SIGN IN",
    ctaSignUp: "CITIZEN SIGN UP",
    menuCivicTools: "CIVIC TOOLS & VERIFICATION",
    menuInecRegisters: "OFFICIAL INEC REGISTERS",
    menuStaffPortals: "STAFF PORTALS",
    menuLiveTools: "LIVE ELECTION TOOLS",
    menuLanguage: "LANGUAGE",

    neutralityBanner:
      "VoteTrace Nigeria preserves citizen Form EC8A evidence separately from official INEC results and never declares election winners.",
    footerSummary:
      "Independent, non-partisan citizen election result documentation, cryptographic evidence preservation, and official INEC collation reconciliation infrastructure for the 2027 Nigerian General Elections.",
    footerMandate:
      "NEUTRALITY MANDATE: VOTETRACE NEVER PROJECTS OR DECLARES ELECTION WINNERS. EVERY RECORD IS PRESERVED FOR PUBLIC SCRUTINY.",
    footerPlatformHeading: "PLATFORM",
    footerAccountHeading: "ACCOUNT & GOVERNANCE",

    heroBadge: "2027 NIGERIAN GENERAL ELECTIONS",
    heroSubBadge: "CITIZEN EVIDENCE & TRANSPARENCY INFRASTRUCTURE",
    heroEyebrow:
      "Independent Polling-Unit Documentation & Official Collation Audit",
    heroHeadlinePart1: "EVERY POLLING UNIT.",
    heroHeadlineHighlight: "EVERY RESULT.",
    heroHeadlinePart2: "EVERY RECORD.",
    heroDescription:
      "When a Presiding Officer publicly announces the count at any of Nigeria's 176,846 polling units, citizens can document the figures, preserve the original Form EC8A photograph in cryptographically locked storage, and compare multi-witness records against subsequent INEC publications.",
    heroSearchPlaceholder:
      "Lookup Polling Unit code (e.g. 24-08-05-012) or location (Falomo, Wuse, Jakara)...",
    heroSearchButton: "SEARCH REGISTER",
    heroBrowseStates: "BROWSE 36 STATES + FCT",
    heroPartiesLink: "POLITICAL PARTIES",
    heroCandidatesLink: "2027 Elections & Versioned Candidacies",
    charterEyebrow: "NON-PARTISAN CHARTER",
    charterTitle:
      "Built to preserve primary evidence, never to call elections.",
    charterBullet1:
      "Never declares or projects winners from citizen submissions.",
    charterBullet2:
      "Reviewer transcriptions never overwrite manually reported figures.",
    charterBullet3: "Conflicting or minority submissions are never deleted.",
    bentoPuLabel: "POLLING UNITS NATIONWIDE",
    bentoPuSub: "OFFICIAL INEC DELIMITATION REGISTER",
    bentoWardsLabel: "REGISTRATION AREAS / WARDS",
    bentoFederationLabel: "FEDERATION COVERAGE",
    bentoPartiesLabel: "BALLOT DIRECTORY",
    bentoPartiesSub: "REGISTERED POLITICAL PARTIES",
    streamEyebrow: "EVIDENCESTREAM LEDGER · HOW VOTETRACE VERIFIES EVERY SHEET",
    streamTitle:
      "From polling-unit announcement to immutable collation comparison",
    streamDesc:
      "Every submission stacks on an append-only cryptographic timeline. Uploads are acknowledged and locked in storage first; perceptual duplicate checks, blind human verification, multi-citizen consensus, and official INEC comparisons run asynchronously without ever mutating original evidence.",
    capabilitiesEyebrow: "CORE PLATFORM CAPABILITIES",
    capabilitiesTitle: "Engineered for Nigerian election-day conditions",
    capabilitiesLink: "INSPECT ELECTION FORM TEMPLATES",
    zonesEyebrow: "NATIONAL ELECTORAL GEOGRAPHY DATABASE",
    zonesTitle:
      "Official INEC Federation Breakdown (All 6 Geopolitical Zones)",
    zonesButton: "OPEN INTERACTIVE PU EXPLORER",
    apiEyebrow: "PUBLIC REST API",
    apiTitle: "Open electoral reference endpoints live today",

    dashboardEyebrow: "NATIONAL TRANSPARENCY LEDGER",
    dashboardTitle: "2027 ELECTION COVERAGE DASHBOARD",
    dashboardDesc:
      "Inspect citizen-submitted Form EC8A coverage across Nigeria's 36 States + FCT, 774 LGAs, 8,809 Wards, and 176,846 Polling Units.",
    dashboardFilterLabel: "FILTER BY LIVE 2027 ELECTION",
    dashboardAllElections: "All 2027 Elections Combined",
    dashboardOpenMap: "OPEN INTERACTIVE MAP",
    dashboardKpiPus: "NATIONAL POLLING UNITS",
    dashboardKpiCoverage: "REPORTING COVERAGE",
    dashboardKpiCorroborated: "CORROBORATED PUS",
    dashboardKpiPending: "AWAITING VERIFICATION",
    dashboardKpiConflict: "CONFLICTING / REVIEW",
    dashboardStateTableTitle: "STATE-BY-STATE COVERAGE (36 STATES + FCT)",
    dashboardEvidenceStreamTitle: "LIVE CONFIRMED EVIDENCE STREAM",
    mapEyebrow: "INTERACTIVE GEOGRAPHIC VIEW",
    mapTitle: "NIGERIA POLLING-UNIT COVERAGE MAP",
    mapDesc:
      "Explore state-by-state citizen Form EC8A reporting density and click any state to inspect its verification breakdown.",
    mapToggleBoth: "Choropleth + Markers",
    mapToggleMarkers: "Markers Only",

    discrepanciesEyebrow: "OFFICIAL COLLATION RECONCILIATION",
    discrepanciesTitle: "PUBLIC DISCREPANCY EXPLORER",
    discrepanciesDesc:
      "Factual, neutral comparisons between corroborated citizen Form EC8A evidence and published INEC records for public and legal scrutiny.",
    assistantEyebrow: "GROUNDED CIVIC ANALYTICS",
    assistantTitle: "ELECTION DATA ASSISTANT",
    assistantDesc:
      "Ask factual questions about polling-unit coverage, party tallies, or official discrepancies. Every answer cites live database records.",
    pollingUnitsEyebrow: "ELECTORAL GEOGRAPHY HIERARCHY",
    pollingUnitsTitle: "NATIONAL POLLING-UNIT REGISTER",
    partiesEyebrow: "NON-PARTISAN PARTY REGISTER",
    partiesTitle: "REGISTERED POLITICAL PARTIES",
    candidatesEyebrow: "VERSIONED CANDIDACIES & TEMPLATES",
    candidatesTitle: "2027 ELECTIONS & CANDIDATES",

    submitEyebrow: "CITIZEN EVIDENCE REPORTING",
    submitTitle: "SUBMIT FORM EC8A RESULT",
    submitDesc:
      "Document announced polling-unit figures and lock the original Form EC8A photograph with SHA-256 cryptographic proof.",
    submitStep1: "1. LOCATION & ELECTION",
    submitStep2: "2. ENTER FIGURES & PHOTO",
    submitStep3: "3. CONFIRM & SEAL",
    submitStep1Short: "1. LOCATION",
    submitStep2Short: "2. FIGURES",
    submitStep3Short: "3. CONFIRM",
    loginEyebrow: "CITIZEN ACCOUNT ACCESS",
    loginTitle: "SIGN IN TO VOTETRACE",
    loginDesc:
      "Sign in with Google or your registered email/phone to submit polling-unit evidence and manage your saved polling unit.",
    registerEyebrow: "CITIZEN ACCOUNT",
    registerTitle: "REGISTER TO REPORT",
    registerDesc:
      "Create a verified account once, save your default polling unit, and submit polling-unit results in seconds on election day.",
    registerPrivacyTitle: "CITIZEN PRIVACY PROTECTION",
    registerPrivacyDesc:
      "Your name, email, phone number, and account ID are never shown on public polling-unit pages, public APIs, or downloadable evidence bundles.",

    integrityHeading: "CRYPTOGRAPHIC INTEGRITY & GOVERNANCE",
    integritySubheading:
      "Independent audit-chain health, RFC 6962 Merkle checkpoints, RFC 3161 timestamps, legal holds, and offline Evidence Package verification.",
    offlineVerifierTitle: "OFFLINE EVIDENCE BUNDLE & MERKLE VERIFIER",
    locationPrivacyShort:
      "Optional GPS coordinates are encrypted, never shown publicly, and automatically purged 90 days after the election unless under legal hold.",
  },
  ha: {
    navDashboard: "ALLON BAYANI",
    navDiscrepancies: "BAMBANCE-BAMBANCE",
    navAssistant: "MATAIMAKI",
    navMap: "TASWIRA",
    navPollingUnits: "RUMFUNAN ZABE",
    navParties: "JAM'IYYU",
    navCandidates: "'YAN TAKARA 2027",
    navIntegrity: "INGANCI",
    navReview: "BINCIKE",
    navExplore: "KARA GANI",
    navOps: "OPS",
    ctaSubmitResult: "AIKA SAKAMAKO",
    ctaSignIn: "SHIGA",
    ctaSignUp: "YI RAJISTA",
    menuCivicTools: "KAYAN AIKI DA TANTANCEWA",
    menuInecRegisters: "RAJISTAR INEC TA HUKUMA",
    menuStaffPortals: "SHAFIN MA'AIKATA",
    menuLiveTools: "KAYAN ZABE KAI TSAYE",
    menuLanguage: "HARSHE",

    neutralityBanner:
      "VoteTrace Nigeria tana adana shaidar Form EC8A ta jama'a daban da sakamakon INEC kuma ba ta taba bayyana wanda ya lashe zabe ba.",
    footerSummary:
      "Dandalin jama'a mai zaman kansa na tattara sakamakon zabe, adana shaida da tsarin lambar sirri, da kwatanta sakamakon INEC na zaben Najeriya na 2027.",
    footerMandate:
      "KA'IDAR RASHIN NUNA BANBANCI: VOTETRACE BA TA BAYYANA WANDA YA LASHE ZABE BA. ANA ADANA KOWACE SHAIDA DOMIN DUBAWA GA JAMA'A.",
    footerPlatformHeading: "DANDALI",
    footerAccountHeading: "ASUSUN MAI AMFANI",

    heroBadge: "ZABEN NAJERIYA NA 2027",
    heroSubBadge: "TSARIN SHAIDAR JAMA'A DA GASKIYA",
    heroEyebrow:
      "Tattara Sakamakon Rumfunan Zabe Mai Zaman Kansa da Binciken Tattara Sakamako",
    heroHeadlinePart1: "KOWACE RUMFAR ZABE.",
    heroHeadlineHighlight: "KOWANE SAKAMAKO.",
    heroHeadlinePart2: "KOWANE BAYANI.",
    heroDescription:
      "Da zarar jami'in zabe ya bayyana sakamako a kowace rumfar zabe cikin 176,846 a Najeriya, 'yan kasa za su iya rubuta alkaluma, adana hoton Form EC8A cikin ma'ajiya mai tsaro, da kwatanta shaidu da bayanan INEC.",
    heroSearchPlaceholder:
      "Nemo lambar Rumfar Zabe (misali 24-08-05-012) ko wuri (Falomo, Wuse, Jakara)...",
    heroSearchButton: "NEMO A RAJISTA",
    heroBrowseStates: "DUBA JIHOHI 36 + FCT",
    heroPartiesLink: "JAM'IYYUN SIYASA",
    heroCandidatesLink: "Zaben 2027 da 'Yan Takara",
    charterEyebrow: "YARJEJENIYAR RASHIN BANBANCI",
    charterTitle:
      "An gina shi ne don adana sahihiyar shaida, ba don bayyana wanda ya yi nasara ba.",
    charterBullet1:
      "Ba ya taba bayyana ko hasashen wanda ya lashe zabe daga rahotannin jama'a.",
    charterBullet2:
      "Binciken masu tantancewa ba ya taba goge alkaluman da 'yan kasa suka rubuta.",
    charterBullet3:
      "Ba a taba goge rahotanni masu sabani ko na tsiraru ba.",
    bentoPuLabel: "RUMFUNAN ZABE A KASA",
    bentoPuSub: "RAJISTAR INEC TA HUKUMA",
    bentoWardsLabel: "GUNDUMOMI / WARDS",
    bentoFederationLabel: "FAFIN TARAYYA",
    bentoPartiesLabel: "JADAWALIN JAM'IYYU",
    bentoPartiesSub: "JAM'IYYUN SIYASA MASU RAJISTA",
    streamEyebrow: "JERIN SHAIDA · YADDA VOTETRACE KE TANTANCE KOWACE TAKARDA",
    streamTitle:
      "Daga bayyana sakamako a rumfar zabe zuwa kwatanta tattara sakamako",
    streamDesc:
      "Ana adana kowane rahoto a jerin tarihi mai tsaro wanda ba a canzawa. Ana tabbatar da lambar SHA-256 da tantancewa ba tare da taba ainihin shaida ba.",
    capabilitiesEyebrow: "KARFIN DANDALIN",
    capabilitiesTitle: "An tsara shi don yanayin ranar zabe a Najeriya",
    capabilitiesLink: "DUBA TSARIN TAKARDUN ZABE",
    zonesEyebrow: "TASWIRAR ZABEN KASA",
    zonesTitle: "Rabon Tarayyar INEC (Dukkan Yankuna 6)",
    zonesButton: "BUDE MAI NEMAN RUMFAR ZABE",
    apiEyebrow: "BUDADDEN API NA JAMA'A",
    apiTitle: "Bayanin zabe a bude ga kowa a yau",

    dashboardEyebrow: "ALLON GASKIYA NA KASA",
    dashboardTitle: "ALLON RAHOTANNIN ZABEN 2027",
    dashboardDesc:
      "Duba yadda 'yan kasa ke tura takardun Form EC8A a Jihohi 36 + FCT, Kananan Hukumomi 774, Gundumomi 8,809, da Rumfunan Zabe 176,846.",
    dashboardFilterLabel: "TACE TA ZABEN 2027",
    dashboardAllElections: "Dukkan Zabukan 2027 Tare",
    dashboardOpenMap: "BUDE TASWIRA",
    dashboardKpiPus: "RUMFUNAN ZABE A KASA",
    dashboardKpiCoverage: "YAWAN RAHOTANNI",
    dashboardKpiCorroborated: "RUMFUNA MASU TABBACI",
    dashboardKpiPending: "JIRAN TANTANCEWA",
    dashboardKpiConflict: "MASU SABANI / BINCIKE",
    dashboardStateTableTitle: "RAHOTANNIN KOWACE JIHA (JIHOHI 36 + FCT)",
    dashboardEvidenceStreamTitle: "SHAIDU MASU TABBACI KAI TSAYE",
    mapEyebrow: "TASWIRAR KASA KAI TSAYE",
    mapTitle: "TASWIRAR RUMFUNAN ZABEN NAJERIYA",
    mapDesc:
      "Duba yawan rahotannin Form EC8A a kowace jiha sannan ka danna kowace jiha don ganin cikakken bayani.",
    mapToggleBoth: "Taswira + Alamomi",
    mapToggleMarkers: "Alamomi Kadai",

    discrepanciesEyebrow: "KWATANTA SAKAMAKON HUKUMA",
    discrepanciesTitle: "MAI DUBA BAMBANCE-BAMBANCE",
    discrepanciesDesc:
      "Kwatanta gaskiya tsakanin shaidar Form EC8A ta jama'a da sakamakon INEC domin binciken jama'a da na shari'a.",
    assistantEyebrow: "MATAIMAKIN BAYANAN ZABE",
    assistantTitle: "MATAIMAKIN BAYANAN ZABE",
    assistantDesc:
      "Yi tambayoyi na gaskiya game da rumfunan zabe, alkaluma, ko bambance-bambance tare da tushen bayanan kai tsaye.",
    pollingUnitsEyebrow: "TSARIN WURAREN ZABE",
    pollingUnitsTitle: "RAJISTAR RUMFUNAN ZABE TA KASA",
    partiesEyebrow: "RAJISTAR JAM'IYYU",
    partiesTitle: "JAM'IYYUN SIYASA MASU RAJISTA",
    candidatesEyebrow: "'YAN TAKARA DA TAKARDUN ZABE",
    candidatesTitle: "ZABEN 2027 DA 'YAN TAKARA",

    submitEyebrow: "AIKA SHAIDAR JAMA'A",
    submitTitle: "AIKA SAKAMAKON FORM EC8A",
    submitDesc:
      "Shigar da alkaluman da aka bayyana a rumfar zabe sannan ka adana hoton Form EC8A da tsaron SHA-256.",
    submitStep1: "1. WURI DA ZABE",
    submitStep2: "2. SHIGAR DA ALKALUMA DA HOTO",
    submitStep3: "3. TABBATAR DA AIKAWA",
    submitStep1Short: "1. WURI",
    submitStep2Short: "2. ALKALUMA",
    submitStep3Short: "3. TABBATAR",
    loginEyebrow: "SHIGA ASUSUN DAN KASA",
    loginTitle: "SHIGA VOTETRACE",
    loginDesc:
      "Shiga da Google ko imel/lambar wayarka don aika sakamakon rumfar zabe da sarrafa rumfarka.",
    registerEyebrow: "ASUSUN DAN KASA",
    registerTitle: "YI RAJISTA DON AIKA RAHOTO",
    registerDesc:
      "Bude asusu sau daya, ajiye rumfar zabenka, sannan ka rika tura sakamako cikin sauki a ranar zabe.",
    registerPrivacyTitle: "KARE SIRRIN DAN KASA",
    registerPrivacyDesc:
      "Ba a taba nuna sunanka, imel, lambar waya, ko lambar asusunka a shafukan jama'a ba.",

    integrityHeading: "INGANCIN BAYANAI DA TSARON SHAIDA",
    integritySubheading:
      "Tabbatar da jerin bincike, alamomin Merkle RFC 6962, tambarin lokaci RFC 3161, riqon shari'a, da tantance kundin shaida ba tare da intanet ba.",
    offlineVerifierTitle: "MAI TANTANCE KUNDIN SHAIDA DA MERKLE",
    locationPrivacyShort:
      "Ana boye bayanan GPS na zabi, ba a nuna su ga jama'a, kuma ana goge su bayan kwanaki 90 da zabe sai dai idan akwai umarnin kotu.",
  },
  yo: {
    navDashboard: "PATAKO IROYIN",
    navDiscrepancies: "IYATO ESO",
    navAssistant: "OLURANLOWO",
    navMap: "MAAPU",
    navPollingUnits: "IBUDO IDIBO",
    navParties: "AWON EGBE",
    navCandidates: "AWON OLUDIDE 2027",
    navIntegrity: "ODODO ERI",
    navReview: "AYEWO",
    navExplore: "WAWADI",
    navOps: "OPS",
    ctaSubmitResult: "FI ESO RANSE",
    ctaSignIn: "WOLE",
    ctaSignUp: "FORUKOSILE",
    menuCivicTools: "AWON IRINSE AYEWO",
    menuInecRegisters: "IWE AKOSILE INEC",
    menuStaffPortals: "AWON OJU-IWE OSISE",
    menuLiveTools: "IRINSE IDIBO LORI AYE",
    menuLanguage: "EDE",

    neutralityBanner:
      "VoteTrace Nigeria n toju eri Form EC8A awon araalu loto kuro lara esi INEC, ko si kede eni ti o bori ninu idibo rara.",
    footerSummary:
      "Ibi akosile esi idibo aladani fun awon araalu, ipamo eri pelu aabo onka, ati ifiwera esi INEC fun Idibo Gbogbogbo Naijiria 2027.",
    footerMandate:
      "OFIN AILAISOJU: VOTETRACE KO KEDE ENI TI O BORI NINU IDIBO RARA. GBOGBO AKOSILE WA NI IPAMO FUN AYEWO GBOGBO ENIYAN.",
    footerPlatformHeading: "IPILASILE",
    footerAccountHeading: "AKAWONTI ATI ISAKOSO",

    heroBadge: "IDIBO GBOGBOGBO NAIJIRIA 2027",
    heroSubBadge: "IPAMO ERI ARAALU ATI AYEWO ODODO",
    heroEyebrow:
      "Akosile Ibudo Idibo Aladani ati Ayewo Akopo Esi Idibo",
    heroHeadlinePart1: "GBOGBO IBUDO IDIBO.",
    heroHeadlineHighlight: "GBOGBO ESI.",
    heroHeadlinePart2: "GBOGBO AKOSILE.",
    heroDescription:
      "Nigba ti Oludari Idibo ba kede esi ni eyikeyi ninu awon ibudo idibo 176,846 ni Naijiria, awon araalu le ko awon onka sile, toju aworan Form EC8A pelu aabo, ki won si fi we esi INEC.",
    heroSearchPlaceholder:
      "Wa nomba Ibudo Idibo (fun apeere 24-08-05-012) tabi ibi (Falomo, Wuse, Jakara)...",
    heroSearchButton: "WA NINU AKOSILE",
    heroBrowseStates: "WO IPINLE 36 + FCT",
    heroPartiesLink: "AWON EGBE OSELU",
    heroCandidatesLink: "Idibo 2027 ati Awon Oludije",
    charterEyebrow: "ADEHUN AILAISOJU",
    charterTitle:
      "A ko o lati toju eri ododo, kii se lati kede olubori idibo.",
    charterBullet1:
      "Ko kede tabi sotele eni ti o bori lati inu iroyin araalu.",
    charterBullet2:
      "Ayewo awon oluyeworan ko yi onka ti araalu ko sile pada.",
    charterBullet3:
      "A ko pa awon iroyin ti o ni iyato tabi ti eniyan die re rara.",
    bentoPuLabel: "AWON IBUDO IDIBO ORILE-EDE",
    bentoPuSub: "IWE AKOSILE INEC",
    bentoWardsLabel: "AWON AGBEGBE / WARDS",
    bentoFederationLabel: "GBOGBO ORILE-EDE",
    bentoPartiesLabel: "ATOKUN EGBE",
    bentoPartiesSub: "AWON EGBE OSELU TI A FORUKOSILE",
    streamEyebrow: "ATOKUN ERI · BI VOTETRACE SE N YE GBOGBO IWE WO",
    streamTitle:
      "Lati ikede ibudo idibo titi de ifiwera esi gbogbogbo",
    streamDesc:
      "Gbogbo ifiranṣe ni a n to sori akosile aabo ti a ko le yi pada. A n se idaniloju SHA-256 ati ayewo eniyan laisi yiyipada eri akoko.",
    capabilitiesEyebrow: "AGBARA IPILASILE",
    capabilitiesTitle: "A se e fun ipo ojo idibo ni Naijiria",
    capabilitiesLink: "YE AWON IWE IDIBO WO",
    zonesEyebrow: "AKOSILE ILE IDIBO ORILE-EDE",
    zonesTitle: "Pipin Ijoba Apapo INEC (Gbogbo Agbegbe 6)",
    zonesButton: "SI OLUSAWARI IBUDO IDIBO",
    apiEyebrow: "API GBOGBOGBO",
    apiTitle: "Awon oju-ona data idibo wa ni sisi loni",

    dashboardEyebrow: "PATAKO ODODO ORILE-EDE",
    dashboardTitle: "PATAKO IROYIN IDIBO 2027",
    dashboardDesc:
      "Ye awon ifiranṣe Form EC8A awon araalu wo kaakiri Ipinle 36 + FCT, Ijoba Ibile 774, Agbegbe 8,809, ati Ibudo Idibo 176,846.",
    dashboardFilterLabel: "SE AYEWO NIPASE IDIBO 2027",
    dashboardAllElections: "Gbogbo Idibo 2027 Papo",
    dashboardOpenMap: "SI MAAPU",
    dashboardKpiPus: "IBUDO IDIBO ORILE-EDE",
    dashboardKpiCoverage: "IPIN IROYIN",
    dashboardKpiCorroborated: "IBUDO TI A FIDI MULE",
    dashboardKpiPending: "N DURO DE AYEWO",
    dashboardKpiConflict: "IYATO / AYEWO",
    dashboardStateTableTitle: "IROYIN IPINLE KOOKAN (IPINLE 36 + FCT)",
    dashboardEvidenceStreamTitle: "AWON ERI TI A FIDI MULE LORI AYE",
    mapEyebrow: "AWORAN MAAPU ORILE-EDE",
    mapTitle: "MAAPU AWON IBUDO IDIBO NAIJIRIA",
    mapDesc:
      "Wo iwon iroyin Form EC8A ni ipinle kookan ki o si te ipinle eyikeyi lati ri alaye kikun.",
    mapToggleBoth: "Maapu + Awon Ami",
    mapToggleMarkers: "Awon Ami Nikan",

    discrepanciesEyebrow: "IFIWERA ESI INEC",
    discrepanciesTitle: "OLUSAWARI IYATO ESI",
    discrepanciesDesc:
      "Ifiwera ododo laarin eri Form EC8A awon araalu ati esi ti INEC te jade fun ayewo gbogbo eniyan.",
    assistantEyebrow: "OLURANLOWO DATA IDIBO",
    assistantTitle: "OLURANLOWO DATA IDIBO",
    assistantDesc:
      "Beere awon ibeere ododo nipa ibudo idibo, onka egbe, tabi iyato esi pelu eri lati inu ibi ipamo data.",
    pollingUnitsEyebrow: "ETO AWON IBUDO IDIBO",
    pollingUnitsTitle: "IWE AKOSILE IBUDO IDIBO ORILE-EDE",
    partiesEyebrow: "AKOSILE AWON EGBE OSELU",
    partiesTitle: "AWON EGBE OSELU TI A FORUKOSILE",
    candidatesEyebrow: "AWON OLUDIJE ATI IWE IDIBO",
    candidatesTitle: "IDIBO 2027 ATI AWON OLUDIJE",

    submitEyebrow: "FIFIRANSE ERI ARAALU",
    submitTitle: "FI ESI FORM EC8A RANSE",
    submitDesc:
      "Ko awon onka ti a kede ni ibudo idibo ki o si pa aworan Form EC8A mo pelu aabo SHA-256.",
    submitStep1: "1. IBUDO ATI IDIBO",
    submitStep2: "2. ONKA ATI AWORAN",
    submitStep3: "3. FIDI MULE KI O FI RANSE",
    submitStep1Short: "1. IBUDO",
    submitStep2Short: "2. ONKA",
    submitStep3Short: "3. FIDI MULE",
    loginEyebrow: "IWOLE ARAALU",
    loginTitle: "WOLE SI VOTETRACE",
    loginDesc:
      "Wole pelu Google tabi imeeli/nomba foonu re lati fi esi ibudo idibo ranse.",
    registerEyebrow: "AKAWONTI ARAALU",
    registerTitle: "FORUKOSILE LATI FI IROYIN RANSE",
    registerDesc:
      "Da akawonti sile leekan, toju ibudo idibo re, ki o si fi esi ranse ni irorun ni ojo idibo.",
    registerPrivacyTitle: "IDAABOBO ASIRI ARAALU",
    registerPrivacyDesc:
      "Oruko re, imeeli, nomba foonu, ati ID akawonti re ko ni han loju iwe gbogbo eniyan rara.",

    integrityHeading: "ODODO ERI ATI ISAKOSO AABO",
    integritySubheading:
      "Ayewo ewon igbasile, ami Merkle RFC 6962, ami akoko RFC 3161, idaduro ofin, ati idaniloju apo eri lai lo ori ero ayelujara.",
    offlineVerifierTitle: "OLUDANILOJU APO ERI ATI MERKLE",
    locationPrivacyShort:
      "A n fi aabo bo ipo GPS ti o ba yan, ko ni han si gbogbo eniyan, a o si paa re leyin ojo 90 idibo ayafi ti idaduro ofin ba wa.",
  },
  ig: {
    navDashboard: "NGOSI OHA",
    navDiscrepancies: "NDICHE AKUKO",
    navAssistant: "ONYE INYEMAKA",
    navMap: "MAAPU",
    navPollingUnits: "EBE NTULI AKA",
    navParties: "OTU NDORO-NDORO",
    navCandidates: "NDI AZO 2027",
    navIntegrity: "EZIOKWU AKA",
    navReview: "NLEBA ANYA",
    navExplore: "CHOPUTA",
    navOps: "OPS",
    ctaSubmitResult: "ZIGA NSOMPUTA",
    ctaSignIn: "BANYE",
    ctaSignUp: "DEBANYE AHA",
    menuCivicTools: "NGWA NNYOCHA OHA",
    menuInecRegisters: "NDEKO INEC NKE GOO",
    menuStaffPortals: "EBE NDI ORU",
    menuLiveTools: "NGWA NTULI AKA",
    menuLanguage: "ASUSU",

    neutralityBanner:
      "VoteTrace Nigeria na-echekwa ihe akaebe Form EC8A ndi obodo iche site na nsomputa INEC ma o dighi mgbe o na-ekwupụta onye meriri.",
    footerSummary:
      "Usoro nchekwa ihe akaebe ntuli aka nke ndi obodo, nchekwa akara nzuzo, na ntule nsomputa INEC maka Ntuli Aka Naijiria 2027.",
    footerMandate:
      "IWU ENWEGHI MMASỊ: VOTETRACE ANAGHI EKWUPUTA ONYE MERIRI NTULI AKA. A NA-ECHEKWA NDEKO O BULA MAKA NNYOCHA OHA.",
    footerPlatformHeading: "USORO",
    footerAccountHeading: "AKAUNTU NA OCHICHI",

    heroBadge: "NTULI AKA NAIJIRIA 2027",
    heroSubBadge: "NCHEBE IHE AKAEBE NDI OBODO NA EZIOKWU",
    heroEyebrow:
      "Ndeko Ebe Ntuli Aka Nke Ndi Obodo na Nnyocha Nchikota Nsomputa",
    heroHeadlinePart1: "EBE NTULI AKA O BULA.",
    heroHeadlineHighlight: "NSOMPUTA O BULA.",
    heroHeadlinePart2: "NDEKO O BULA.",
    heroDescription:
      "Mgbe onye isi ntuli aka kwuputara onu ogugu na nke o bula n'ime ebe ntuli aka 176,846 na Naijiria, ndi obodo nwere ike ideputa onu ogugu, chekwaa foto Form EC8A, ma tule ya na nsomputa INEC.",
    heroSearchPlaceholder:
      "Choo koodu Ebe Ntuli Aka (dika 24-08-05-012) ma o bu ebe (Falomo, Wuse, Jakara)...",
    heroSearchButton: "CHOO NA NDEKO",
    heroBrowseStates: "LEE STEETI 36 + FCT",
    heroPartiesLink: "OTU NDORO-NDORO",
    heroCandidatesLink: "Ntuli Aka 2027 na Ndi Azo",
    charterEyebrow: "NKWA ENWEGHI MMASỊ",
    charterTitle:
      "E wuru ya iji chekwaa ezi ihe akaebe, obughi ikwuputa onye meriri.",
    charterBullet1:
      "O dighi mgbe o na-ekwuputa onye meriri site na akuko ndi obodo.",
    charterBullet2:
      "Nnyocha ndi nleba anya anaghi ehichapu onu ogugu ndi obodo tinyere.",
    charterBullet3:
      "A naghi ehichapu akuko ndi nwere ndiche ma o bu nke ndi pere mpe.",
    bentoPuLabel: "EBE NTULI AKA NA MBA",
    bentoPuSub: "NDEKO INEC NKE OHA",
    bentoWardsLabel: "OGBE / WARDS",
    bentoFederationLabel: "MGBASA MBA",
    bentoPartiesLabel: "NDEKO OTU NDORO-NDORO",
    bentoPartiesSub: "OTU NDORO-NDORO E DEBANYERE AHA",
    streamEyebrow: "USORO IHE AKAEBE · OTU VOTETRACE SI ENYOCHA AKWUKWO O BULA",
    streamTitle:
      "Site na nkwuputa ebe ntuli aka ruo na ntule nchikota",
    streamDesc:
      "A na-edobe akuko o bula na ndeko echedoro nke a naghi agbanwe. A na-enyocha SHA-256 na nnyocha mmadu n'enweghi mgbanwe n'ihe akaebe mbu.",
    capabilitiesEyebrow: "IKE USORO A",
    capabilitiesTitle: "E mere ya maka onodu ubochi ntuli aka na Naijiria",
    capabilitiesLink: "LEE USORO AKWUKWO NTULI AKA",
    zonesEyebrow: "NDEKO ALA NTULI AKA MBA",
    zonesTitle: "Nkewa INEC Nke Mba (Mpaghara 6 Nile)",
    zonesButton: "MEPEE NCHOTA EBE NTULI AKA",
    apiEyebrow: "API OHA",
    apiTitle: "Oghere data ntuli aka di ndu taa",

    dashboardEyebrow: "NGOSI EZIOKWU MBA",
    dashboardTitle: "NGOSI NTULI AKA 2027",
    dashboardDesc:
      "Lee nnyefe Form EC8A ndi obodo n'ofe Steeti 36 + FCT, Okpuru Ochichi 774, Ogbe 8,809, na Ebe Ntuli Aka 176,846.",
    dashboardFilterLabel: "HOORO SITE NA NTULI AKA 2027",
    dashboardAllElections: "Ntuli Aka 2027 Nile Jikoro Onu",
    dashboardOpenMap: "MEPEE MAAPU",
    dashboardKpiPus: "EBE NTULI AKA MBA",
    dashboardKpiCoverage: "OGOGO NNYEFE",
    dashboardKpiCorroborated: "EBE E KWENYERE",
    dashboardKpiPending: "NA-ECHE NNYOCHA",
    dashboardKpiConflict: "NDICHE / NLEBA ANYA",
    dashboardStateTableTitle: "NKOWA STEETI O BULA (STEETI 36 + FCT)",
    dashboardEvidenceStreamTitle: "IHE AKAEBE E KWENYERE UGBUA",
    mapEyebrow: "MAAPU ALA NAIJIRIA",
    mapTitle: "MAAPU EBE NTULI AKA NAIJIRIA",
    mapDesc:
      "Nyochaa onu ogugu nnyefe Form EC8A na steeti o bula ma pia steeti o bula iji hu nkowa zuru ezu.",
    mapToggleBoth: "Maapu + Akara",
    mapToggleMarkers: "Akara Nani",

    discrepanciesEyebrow: "NTULE NCHIKOTA INEC",
    discrepanciesTitle: "NCHOTA NDICHE NSOMPUTA",
    discrepanciesDesc:
      "Ntule eziokwu n'etiti ihe akaebe Form EC8A ndi obodo na ndeko INEC biputara maka nnyocha oha na iwu.",
    assistantEyebrow: "ONYE INYEMAKA DATA NTULI AKA",
    assistantTitle: "ONYE INYEMAKA DATA NTULI AKA",
    assistantDesc:
      "Juo ajuju eziokwu gbasara ebe ntuli aka, onu ogugu otu, ma o bu ndiche nsomputa nke nwere ihe akaebe ndeko.",
    pollingUnitsEyebrow: "USORO EBE NTULI AKA",
    pollingUnitsTitle: "NDEKO EBE NTULI AKA NKE MBA",
    partiesEyebrow: "NDEKO OTU NDORO-NDORO",
    partiesTitle: "OTU NDORO-NDORO E DEBANYERE AHA",
    candidatesEyebrow: "NDI AZO NA AKWUKWO NTULI AKA",
    candidatesTitle: "NTULI AKA 2027 NA NDI AZO",

    submitEyebrow: "NNYEFE IHE AKAEBE NDI OBODO",
    submitTitle: "ZIGA NSOMPUTA FORM EC8A",
    submitDesc:
      "Tinye onu ogugu e kwuputara n'ebe ntuli aka ma chekwaa foto Form EC8A site na nchebe SHA-256.",
    submitStep1: "1. EBE NA NTULI AKA",
    submitStep2: "2. TINYE ONU OGUGU NA FOTO",
    submitStep3: "3. KWENYE MA ZIGA",
    submitStep1Short: "1. EBE",
    submitStep2Short: "2. ONU OGUGU",
    submitStep3Short: "3. KWENYE",
    loginEyebrow: "NBANYE AKAUNTU",
    loginTitle: "BANYE NA VOTETRACE",
    loginDesc:
      "Banye na Google ma o bu email/ekwentị gi iji ziga ihe akaebe ebe ntuli aka.",
    registerEyebrow: "AKAUNTU ONYE OBODO",
    registerTitle: "DEBANYE AHA IJI ZIGA AKUKO",
    registerDesc:
      "Mepụta akauntu otu ugboro, chekwaa ebe ntuli aka gi, ma ziga nsomputa ngwa ngwa n'ubochi ntuli aka.",
    registerPrivacyTitle: "NCHEBE NZUZO ONYE OBODO",
    registerPrivacyDesc:
      "Aha gi, email, nomba ekwentị, na ID akauntu gi anaghi aputa na ibe oha ma o bu API oha.",

    integrityHeading: "NCHEBE IHE AKAEBE NA IWU",
    integritySubheading:
      "Nnyocha usoro ndekọ, akara Merkle RFC 6962, akara oge RFC 3161, njide iwu, na nkwenye ngwugwu ihe akaebe n'enweghi intaneti.",
    offlineVerifierTitle: "ONYE NNYOCHA NGWUGWU IHE AKAEBE NA MERKLE",
    locationPrivacyShort:
      "A na-ezochi ebe GPS nhọrọ, a naghi egosi ya oha, a ga-ehichapukwa ya mgbe ubochi 90 gasiri ma oburu na enweghi njide iwu.",
  },
  pcm: {
    navDashboard: "DASHBOARD",
    navDiscrepancies: "DIFFERENCE",
    navAssistant: "ASSISTANT",
    navMap: "MAP",
    navPollingUnits: "POLLING UNITS",
    navParties: "PARTIES",
    navCandidates: "2027 CANDIDATES",
    navIntegrity: "INTEGRITY",
    navReview: "REVIEW",
    navExplore: "MORE",
    navOps: "OPS",
    ctaSubmitResult: "SEND RESULT",
    ctaSignIn: "SIGN IN",
    ctaSignUp: "JOIN NOW",
    menuCivicTools: "CIVIC TOOLS & CHECKER",
    menuInecRegisters: "OFFICIAL INEC LISTS",
    menuStaffPortals: "STAFF PORTALS",
    menuLiveTools: "LIVE ELECTION TOOLS",
    menuLanguage: "LANGUAGE",

    neutralityBanner:
      "VoteTrace Nigeria dey keep citizen Form EC8A evidence separate from official INEC result and we no dey ever declare election winner.",
    footerSummary:
      "Independent citizen platform to record polling-unit results, lock Form EC8A photo evidence with cryptographic proof, and compare am with official INEC records for 2027 Nigeria General Elections.",
    footerMandate:
      "NEUTRALITY PROMISE: VOTETRACE NO DEY CALL OR DECLARE ELECTION WINNER. EVERY RECORD DEY OPEN FOR PUBLIC CHECK.",
    footerPlatformHeading: "PLATFORM",
    footerAccountHeading: "ACCOUNT & RULES",

    heroBadge: "2027 NIGERIA GENERAL ELECTIONS",
    heroSubBadge: "CITIZEN EVIDENCE & OPEN TRANSPARENCY",
    heroEyebrow:
      "Independent Polling-Unit Result Recording & Collation Check",
    heroHeadlinePart1: "EVERY POLLING UNIT.",
    heroHeadlineHighlight: "EVERY RESULT.",
    heroHeadlinePart2: "EVERY RECORD.",
    heroDescription:
      "Once Presiding Officer announce vote count for any of Nigeria 176,846 polling units, citizens fit record the numbers, snap and lock the original Form EC8A photo, and compare am with official INEC figures.",
    heroSearchPlaceholder:
      "Search Polling Unit code (e.g. 24-08-05-012) or area (Falomo, Wuse, Jakara)...",
    heroSearchButton: "SEARCH REGISTER",
    heroBrowseStates: "CHECK 36 STATES + FCT",
    heroPartiesLink: "POLITICAL PARTIES",
    heroCandidatesLink: "2027 Elections & Candidates List",
    charterEyebrow: "NON-PARTISAN PROMISE",
    charterTitle:
      "We build am to protect original evidence, no be to call election winner.",
    charterBullet1:
      "We no dey ever declare or predict winner from citizen reports.",
    charterBullet2:
      "Reviewer checks no dey ever overwrite numbers wey citizen type.",
    charterBullet3:
      "Reports wey get difference or small count no dey ever get deleted.",
    bentoPuLabel: "POLLING UNITS FOR NIGERIA",
    bentoPuSub: "OFFICIAL INEC REGISTER",
    bentoWardsLabel: "REGISTRATION AREAS / WARDS",
    bentoFederationLabel: "ALL NIGERIA COVERAGE",
    bentoPartiesLabel: "BALLOT DIRECTORY",
    bentoPartiesSub: "REGISTERED POLITICAL PARTIES",
    streamEyebrow: "EVIDENCESTREAM · HOW VOTETRACE DEY CHECK EVERY SHEET",
    streamTitle:
      "From polling-unit announcement reach collation comparison",
    streamDesc:
      "Every report dey enter permanent cryptographic timeline. We lock your upload first before human double-check, duplicate check, and official INEC comparison run without touching original evidence.",
    capabilitiesEyebrow: "WETIN THE PLATFORM FIT DO",
    capabilitiesTitle: "Built specially for Nigeria election-day reality",
    capabilitiesLink: "CHECK ELECTION FORM TEMPLATES",
    zonesEyebrow: "NIGERIA ELECTION GEOGRAPHY DATABASE",
    zonesTitle: "Official INEC Breakdown (All 6 Geopolitical Zones)",
    zonesButton: "OPEN POLLING UNIT FINDER",
    apiEyebrow: "OPEN PUBLIC API",
    apiTitle: "Open election reference data dey live today",

    dashboardEyebrow: "NATIONAL TRANSPARENCY DASHBOARD",
    dashboardTitle: "2027 ELECTION COVERAGE DASHBOARD",
    dashboardDesc:
      "Track citizen Form EC8A reports across Nigeria 36 States + FCT, 774 LGAs, 8,809 Wards, and 176,846 Polling Units.",
    dashboardFilterLabel: "FILTER BY 2027 ELECTION",
    dashboardAllElections: "All 2027 Elections Together",
    dashboardOpenMap: "OPEN NIGERIA MAP",
    dashboardKpiPus: "ALL POLLING UNITS",
    dashboardKpiCoverage: "REPORT COVERAGE",
    dashboardKpiCorroborated: "CONFIRMED PUS",
    dashboardKpiPending: "WAITING FOR CHECK",
    dashboardKpiConflict: "DIFFERENCE / REVIEW",
    dashboardStateTableTitle: "STATE-BY-STATE COVERAGE (36 STATES + FCT)",
    dashboardEvidenceStreamTitle: "LIVE CONFIRMED EVIDENCE FEED",
    mapEyebrow: "LIVE NIGERIA MAP",
    mapTitle: "NIGERIA POLLING-UNIT COVERAGE MAP",
    mapDesc:
      "Check how citizen Form EC8A reports dey come in across states and tap any state to see full breakdown.",
    mapToggleBoth: "Map Shading + Pins",
    mapToggleMarkers: "Pins Only",

    discrepanciesEyebrow: "OFFICIAL COLLATION CHECK",
    discrepanciesTitle: "PUBLIC DIFFERENCE EXPLORER",
    discrepanciesDesc:
      "Plain factual comparison between confirmed citizen Form EC8A evidence and published INEC figures for public review.",
    assistantEyebrow: "FACT-CHECKED ELECTION HELPER",
    assistantTitle: "ELECTION DATA ASSISTANT",
    assistantDesc:
      "Ask straight factual questions about polling-unit coverage, party numbers, or official differences with direct database proof.",
    pollingUnitsEyebrow: "ELECTION LOCATION REGISTER",
    pollingUnitsTitle: "NATIONAL POLLING-UNIT REGISTER",
    partiesEyebrow: "NON-PARTISAN PARTY LIST",
    partiesTitle: "REGISTERED POLITICAL PARTIES",
    candidatesEyebrow: "CANDIDATES & FORM TEMPLATES",
    candidatesTitle: "2027 ELECTIONS & CANDIDATES",

    submitEyebrow: "CITIZEN RESULT REPORT",
    submitTitle: "SEND FORM EC8A RESULT",
    submitDesc:
      "Type the numbers wey Presiding Officer announce and lock original Form EC8A photo with SHA-256 proof.",
    submitStep1: "1. LOCATION & ELECTION",
    submitStep2: "2. NUMBERS & PHOTO",
    submitStep3: "3. CONFIRM & LOCK",
    submitStep1Short: "1. LOCATION",
    submitStep2Short: "2. NUMBERS",
    submitStep3Short: "3. CONFIRM",
    loginEyebrow: "CITIZEN ACCOUNT LOGIN",
    loginTitle: "SIGN IN TO VOTETRACE",
    loginDesc:
      "Sign in with Google or your email/phone to send polling-unit results and manage your saved polling unit.",
    registerEyebrow: "CITIZEN ACCOUNT",
    registerTitle: "REGISTER TO REPORT",
    registerDesc:
      "Create verified account once, save your polling unit, and send polling-unit results sharp-sharp on election day.",
    registerPrivacyTitle: "CITIZEN PRIVACY PROTECTION",
    registerPrivacyDesc:
      "Your name, email, phone number, and account ID no go ever show for public pages, public APIs, or downloaded evidence files.",

    integrityHeading: "CRYPTOGRAPHIC INTEGRITY & PROOF CENTER",
    integritySubheading:
      "Check live audit chain health, RFC 6962 Merkle checkpoints, RFC 3161 timestamps, legal holds, and verify any Evidence Package offline.",
    offlineVerifierTitle: "OFFLINE EVIDENCE BUNDLE & MERKLE CHECKER",
    locationPrivacyShort:
      "Optional GPS location dey encrypted, nobody for public fit see am, and system go delete am 90 days after election unless legal hold dey.",
  },
};

export function isSupportedLocale(val: string | null | undefined): val is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(val ?? "");
}

export function getTranslations(locale?: string | null): CivicUiStrings {
  if (isSupportedLocale(locale)) {
    return UI_TRANSLATIONS[locale];
  }
  return UI_TRANSLATIONS.en;
}
