import type { SupportedLocale } from "./types.ts";

export interface LandingStrings {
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
  bentoWardsSub: string;
  bentoFederationLabel: string;
  bentoFederationSub: string;
  bentoPartiesLabel: string;
  bentoPartiesSub: string;
  streamEyebrow: string;
  streamTitle: string;
  streamDesc: string;
  stream1Time: string;
  stream1Kicker: string;
  stream1Headline: string;
  stream1Deck: string;
  stream1Hash: string;
  stream2Time: string;
  stream2Kicker: string;
  stream2Headline: string;
  stream2Deck: string;
  stream2Hash: string;
  stream3Time: string;
  stream3Kicker: string;
  stream3Headline: string;
  stream3Deck: string;
  stream3Hash: string;
  stream4Time: string;
  stream4Kicker: string;
  stream4Headline: string;
  stream4Deck: string;
  stream4Hash: string;
  capabilitiesEyebrow: string;
  capabilitiesTitle: string;
  capabilitiesLink: string;
  cap1Kicker: string;
  cap1Title: string;
  cap1Desc: string;
  cap2Kicker: string;
  cap2Title: string;
  cap2Desc: string;
  cap3Kicker: string;
  cap3Title: string;
  cap3DescTemplate: string;
  zonesEyebrow: string;
  zonesTitle: string;
  zonesButton: string;
  zoneStatesLabel: string;
  zoneSubStatsTemplate: string;
  apiEyebrow: string;
  apiTitle: string;
  apiDesc: string;
  apiAdapterPrefix: string;
  apiOpenJson: string;
  apiEp1Desc: string;
  apiEp2Desc: string;
  apiEp3Desc: string;
  apiEp4Desc: string;
  apiEp5Desc: string;
  apiEp6Desc: string;
  sdgEyebrow: string;
  sdgTitle: string;
  sdgDesc: string;
  sdgPartnerCta: string;
  sdg16Code: string;
  sdg16Badge: string;
  sdg16Title: string;
  sdg16Desc: string;
  sdg10Code: string;
  sdg10Badge: string;
  sdg10Title: string;
  sdg10Desc: string;
  sdg17Code: string;
  sdg17Badge: string;
  sdg17Title: string;
  sdg17Desc: string;
  sdg9Code: string;
  sdg9Badge: string;
  sdg9Title: string;
  sdg9Desc: string;
  sdg5Code: string;
  sdg5Badge: string;
  sdg5Title: string;
  sdg5Desc: string;
}

export const LANDING_STRINGS: Record<SupportedLocale, LandingStrings> = {
  en: {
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
    bentoWardsSub: "ACROSS {count} LOCAL GOVERNMENTS",
    bentoFederationLabel: "FEDERATION COVERAGE",
    bentoFederationSub: "109 SENATE · 360 REPS · 993 STATE CONST.",
    bentoPartiesLabel: "BALLOT DIRECTORY",
    bentoPartiesSub: "REGISTERED POLITICAL PARTIES",
    streamEyebrow: "EVIDENCESTREAM LEDGER · HOW VOTETRACE VERIFIES EVERY SHEET",
    streamTitle:
      "From polling-unit announcement to immutable collation comparison",
    streamDesc:
      "Every submission stacks on an append-only cryptographic timeline. Uploads are acknowledged and locked in storage first; perceptual duplicate checks, blind human verification, multi-citizen consensus, and official INEC comparisons run asynchronously without ever mutating original evidence.",
    stream1Time: "14:42 WAT · PU 24-08-05-012",
    stream1Kicker: "STAGE 01 · CITIZEN CAPTURE & RECEIPT",
    stream1Headline:
      "Presiding Officer announces Form EC8A at St. Georges Primary School, Falomo II",
    stream1Deck:
      "Authenticated citizen enters announced party scores and photographs the signed Form EC8A. Client computes WebCrypto SHA-256 before upload; server locks the original in compliance storage and issues a verifiable receipt immediately.",
    stream1Hash: "SHA-256: 9f84c2e1...d047b81a",
    stream2Time: "14:43 WAT · INDEPENDENT VERIFICATION",
    stream2Kicker: "STAGE 02 · BLIND DOUBLE-ENTRY + RULE CHECKS",
    stream2Headline:
      "Blind human transcription & Electoral Act arithmetic rules run without touching manual figures",
    stream2Deck:
      "Independent reviewers transcribe the re-encoded result sheet without seeing the citizen's numbers, while deterministic rules check totals, over-voting, and perceptual image duplicates while preserving every record separately.",
    stream2Hash: "METHOD: BLIND DOUBLE-ENTRY + DCT PHASH",
    stream3Time: "15:19 WAT · 14 INDEPENDENT CAPTURES",
    stream3Kicker: "STAGE 03 · INDEPENDENCE-AWARE CONSENSUS",
    stream3Headline:
      "14 distinct camera angles corroborate identical party tallies; 9 WhatsApp re-shares collapsed to 1 cluster",
    stream3Deck:
      "Perceptual hashing (pHash) prevents viral social-media re-uploads from masquerading as separate witnesses. Minority or dissenting reports remain permanently inspectable.",
    stream3Hash: "CLUSTERS: 14 INDEPENDENT · AGREEMENT: 100%",
    stream4Time: "21:05 WAT · COLLATION RECONCILIATION",
    stream4Kicker: "STAGE 04 · OFFICIAL INEC PUBLICATION DIFF",
    stream4Headline:
      "Automated comparison across Polling Unit, Ward (EC8B), LGA (EC8C), State & National tiers",
    stream4Deck:
      "When official INEC records are published, VoteTrace compares party-by-party figures and document versions, generating factual discrepancy dossiers with Merkle + RFC 3161 proofs without ever declaring winners or alleging fraud.",
    stream4Hash: "REF: DSC-2027-LA-000104 · AUDIT CHAIN LOCKED",
    capabilitiesEyebrow: "CORE PLATFORM CAPABILITIES",
    capabilitiesTitle: "Engineered for Nigerian election-day conditions",
    capabilitiesLink: "INSPECT ELECTION FORM TEMPLATES",
    cap1Kicker: "THREE REPORTING MODES",
    cap1Title: "Manual, Photograph, or Combined Entry",
    cap1Desc:
      "Submit structured party tallies alone, upload JPEG/PNG/HEIC/PDF result-sheet photographs alone, or combine both (preferred) for faster blind double-entry verification with instant offline-ready IndexedDB queuing.",
    cap2Kicker: "EVIDENCE INTEGRITY & PRIVACY",
    cap2Title: "7-Year Compliance Lock & NDPA Safety",
    cap2Desc:
      "Confirmed evidence is sealed in immutable storage with Merkle + RFC 3161 timestamps. Public copies strip 100% of EXIF/device metadata, and encrypted GPS purges after 90 days unless under legal hold.",
    cap3Kicker: "5 ELECTION CATEGORIES",
    cap3Title: "Dynamic Ballot & Collation Templates",
    cap3DescTemplate:
      "Supports {categories} using election-specific Form EC8A templates that load strictly the parties contesting that constituency.",
    zonesEyebrow: "NATIONAL ELECTORAL GEOGRAPHY DATABASE",
    zonesTitle:
      "Official INEC Federation Breakdown (All 6 Geopolitical Zones)",
    zonesButton: "OPEN INTERACTIVE PU EXPLORER",
    zoneStatesLabel: "{count} STATES",
    zoneSubStatsTemplate: "POLLING UNITS · {lgas} LGAS · {wards} WARDS",
    apiEyebrow: "PUBLIC REST API",
    apiTitle: "Open electoral reference endpoints live today",
    apiDesc:
      "Journalists, civil society observers, and engineers can query the structured electoral hierarchy, party register, and versioned candidacy records directly via versioned /api/v1 endpoints.",
    apiAdapterPrefix: "ACTIVE ADAPTER:",
    apiOpenJson: "OPEN JSON",
    apiEp1Desc: "All 36 Nigerian States + FCT with INEC codes & official PU totals",
    apiEp2Desc: "Local Government Areas filtered by State ID",
    apiEp3Desc:
      "Registration Areas / Wards mapped to Senatorial & Federal constituencies",
    apiEp4Desc:
      "Instant Polling-Unit lookup by INEC code, legacy slash code, or name",
    apiEp5Desc: "All officially registered INEC political parties",
    apiEp6Desc: "Versioned candidacies preserving substitutions & court orders",
    sdgEyebrow: "UN SUSTAINABLE DEVELOPMENT GOALS (SDG) ALIGNMENT",
    sdgTitle: "Advancing free, fair, and verifiable elections across Nigeria",
    sdgDesc:
      "By giving every citizen across all 176,846 polling units a free, multilingual, tamper-evident way to document publicly announced results, VoteTrace Nigeria directly advances five United Nations Sustainable Development Goals.",
    sdgPartnerCta: "Partner & Grant Inquiries",
    sdg16Code: "SDG 16",
    sdg16Badge: "PRIMARY ANCHOR · TARGETS 16.1, 16.5, 16.6, 16.7, 16.10",
    sdg16Title: "Peace, Justice & Strong Institutions",
    sdg16Desc:
      "Independent SHA-256 and Merkle-anchored Form EC8A documentation builds accountable institutions (16.6), expands participatory oversight (16.7), guarantees open public access to verifiable records (16.10), deters tampering (16.5), and reduces rumor-driven election violence (16.1).",
    sdg10Code: "SDG 10",
    sdg10Badge: "TARGET 10.2",
    sdg10Title: "Reduced Inequalities",
    sdg10Desc:
      "Full 5-language support (English, Hausa, Yorùbá, Igbo, and Nigerian Pidgin) with low-bandwidth mobile access ensures rural and non-English-speaking citizens have equal civic documentation power.",
    sdg17Code: "SDG 17",
    sdg17Badge: "TARGETS 17.16 & 17.17",
    sdg17Title: "Partnerships for the Goals",
    sdg17Desc:
      "Accredited Observer and Partner workspaces unite domestic CSOs, international election missions, newsrooms, and researchers under shared non-partisan verification standards.",
    sdg9Code: "SDG 9",
    sdg9Badge: "TARGET 9.C",
    sdg9Title: "Industry, Innovation & Infrastructure",
    sdg9Desc:
      "Open, zero-AI, cryptographically verifiable digital public infrastructure engineered to stay resilient under real Nigerian election-day mobile network conditions.",
    sdg5Code: "SDG 5",
    sdg5Badge: "TARGET 5.5",
    sdg5Title: "Gender Equality",
    sdg5Desc:
      "Privacy-preserving, NDPA-compliant pseudonymous reporting lowers physical and social barriers so women and youth can participate safely as polling-unit observers and verifiers.",
  },
  ha: {
    heroBadge: "ZAƁEN NAJERIYA NA 2027",
    heroSubBadge: "TSARIN SHAIDAR JAMA'A DA GASKIYA",
    heroEyebrow:
      "Tattara Sakamakon Rumfunan Zaɓe Mai Zaman Kansa da Binciken Tattara Sakamako",
    heroHeadlinePart1: "KOWACE RUMFAR ZAƁE.",
    heroHeadlineHighlight: "KOWANE SAKAMAKO.",
    heroHeadlinePart2: "KOWANE BAYANI.",
    heroDescription:
      "Da zarar jami'in zaɓe ya bayyana sakamako a kowace rumfar zaɓe cikin 176,846 a Najeriya, 'yan ƙasa za su iya rubuta alƙaluma, adana hoton Form EC8A cikin ma'ajiya mai tsaro, da kwatanta shaidu da bayanan INEC.",
    heroSearchPlaceholder:
      "Nemo lambar Rumfar Zaɓe (misali 24-08-05-012) ko wuri (Falomo, Wuse, Jakara)...",
    heroSearchButton: "NEMO A RAJISTA",
    heroBrowseStates: "DUBA JIHOHI 36 + FCT",
    heroPartiesLink: "JAM'IYYUN SIYASA",
    heroCandidatesLink: "Zaɓen 2027 da 'Yan Takara",
    charterEyebrow: "YARJEJENIYAR RASHIN BANBANCI",
    charterTitle:
      "An gina shi ne don adana sahihiyar shaida, ba don bayyana wanda ya yi nasara ba.",
    charterBullet1:
      "Ba ya taɓa bayyana ko hasashen wanda ya lashe zaɓe daga rahotannin jama'a.",
    charterBullet2:
      "Binciken masu tantancewa ba ya taɓa goge alƙaluman da 'yan ƙasa suka rubuta.",
    charterBullet3:
      "Ba a taɓa goge rahotanni masu saɓani ko na tsiraru ba.",
    bentoPuLabel: "RUMFUNAN ZAƁE A ƘASA",
    bentoPuSub: "RAJISTAR INEC TA HUKUMA",
    bentoWardsLabel: "GUNDUMOMI / WARDS",
    bentoWardsSub: "A ƘANANAN HUKUMOMI {count}",
    bentoFederationLabel: "FAƊIN TARAYYA",
    bentoFederationSub: "MAJALISAR DATTijAI 109 · WAKILAI 360 · JIHAR 993",
    bentoPartiesLabel: "JADAWALIN JAM'IYYU",
    bentoPartiesSub: "JAM'IYYUN SIYASA MASU RAJISTA",
    streamEyebrow: "JERIN SHAIDA · YADDA VOTETRACE KE TANTANCE KOWACE TAKARDA",
    streamTitle:
      "Daga bayyana sakamako a rumfar zaɓe zuwa kwatanta tattara sakamako",
    streamDesc:
      "Ana adana kowane rahoto a jerin tarihi mai tsaro wanda ba a canzawa. Ana tabbatar da lambar SHA-256, binciken kwafi, tantancewar masu zaman kansu, da kwatanta da bayanan INEC ba tare da taɓa ainihin shaida ba.",
    stream1Time: "14:42 WAT · PU 24-08-05-012",
    stream1Kicker: "MATAKI NA 01 · SHIGARWAR JAMA'A DA RASIT",
    stream1Headline:
      "Jami'in Zaɓe ya bayyana Form EC8A a Makarantar Firamare ta St. Georges, Falomo II",
    stream1Deck:
      "Ɗan ƙasa mai rajista yana shigar da ƙuri'un jam'iyyu da aka bayyana kuma ya ɗauki hoton Form EC8A. Tsarin yana ƙirƙirar SHA-256 kafin aika wa; uwar garken tana kulle asalin hoton nan take kuma ta ba da rasit.",
    stream1Hash: "SHA-256: 9f84c2e1...d047b81a",
    stream2Time: "14:43 WAT · TANTANCEWA MAI ZAMAN KANTA",
    stream2Kicker: "MATAKI NA 02 · RUBUTAWA SAU BIYU + DOKOKIN ZAƁE",
    stream2Headline:
      "Masu tantancewa suna karanta takardar ba tare da ganin alƙaluman farko ba",
    stream2Deck:
      "Masu tantancewa masu zaman kansu suna rubuta alƙaluma daga hoton takardar yayin da ƙa'idojin Dokar Zaɓe ke duba jimilla da yawan masu kaɗa ƙuri'a ba tare da goge kowane rahoto ba.",
    stream2Hash: "HANYA: RUBUTAWA SAU BIYU + DCT PHASH",
    stream3Time: "15:19 WAT · HOTUNA 14 MASU ZAMAN KANSU",
    stream3Kicker: "MATAKI NA 03 · HAƊIN KAN SHAIDU DABAN-DABAN",
    stream3Headline:
      "Hotuna 14 daga kusurwoyi daban-daban sun tabbatar da sakamako iri ɗaya",
    stream3Deck:
      "Binciken hoto na pHash yana hana hoton WhatsApp da aka sake turawa ya ɓatar da ƙidaya a matsayin shaida da yawa. Rahotanni masu saɓani suna nan a bayyane har abada.",
    stream3Hash: "KUNGIYOYI: 14 MASU ZAMAN KANSU · DAIDAI: 100%",
    stream4Time: "21:05 WAT · KWATANTA TATTAWAR HUKUMA",
    stream4Kicker: "MATAKI NA 04 · GWADAWA DA WALLAFAR INEC",
    stream4Headline:
      "Kwatanta sakamako a matakin Rumfa (EC8A), Gunduma (EC8B), Ƙaramar Hukuma (EC8C), Jiha da Ƙasa",
    stream4Deck:
      "Idan INEC ta fitar da sakamako, VoteTrace tana kwatanta ƙuri'un kowace jam'iyya da sigar takarda, tana fitar da rahoton bambanci da shaidar Merkle + RFC 3161 ba tare da zargin maguɗi ko bayyana nasara ba.",
    stream4Hash: "LAMBA: DSC-2027-LA-000104 · AN KULLE TARIHIN",
    capabilitiesEyebrow: "ƘARFIN DANDALIN",
    capabilitiesTitle: "An tsara shi don yanayin ranar zaɓe a Najeriya",
    capabilitiesLink: "DUBA TSARIN TAKARDUN ZAƁE",
    cap1Kicker: "HANYOYI UKU NA AIKAWA",
    cap1Title: "Shigar Da Alƙaluma, Hoto, Ko Duka Biyu",
    cap1Desc:
      "Aika alƙaluman jam'iyyu kaɗai, ɗora hoton JPEG/PNG/HEIC/PDF kaɗai, ko haɗa duka biyu (wanda aka fi so) domin saurin tantancewa tare da adanawa a layi idan babu intanet.",
    cap2Kicker: "INGANCIN SHAIDA DA TSARON SIRRI",
    cap2Title: "Kullewar Shekaru 7 da Kariyar Dokar NDPA",
    cap2Desc:
      "Ana kulle sahihiyar shaida da alamomin Merkle + RFC 3161. Ana cire bayanan na'ura daga kwafin jama'a, kuma ana goge bayanan GPS bayan kwanaki 90 sai dai idan akwai umarnin kotu.",
    cap3Kicker: "NAU'O'IN ZAƁE 5",
    cap3Title: "Takardun Zaɓe Masu Daidaitawa da Yanki",
    cap3DescTemplate:
      "Yana goyon bayan {categories} ta amfani da takardun Form EC8A waɗanda ke nuna jam'iyyun da ke takara a wannan mazaɓar kawai.",
    zonesEyebrow: "TASWIRAR ZAƁEN ƘASA",
    zonesTitle: "Rabon Tarayyar INEC (Dukkan Yankuna 6)",
    zonesButton: "BUƊE MAI NEMAN RUMFAR ZAƁE",
    zoneStatesLabel: "JIHOHI {count}",
    zoneSubStatsTemplate: "RUMFUNA · ƘANANAN HUKUMOMI {lgas} · GUNDUMOMI {wards}",
    apiEyebrow: "BUƊAƊƊEN API NA JAMA'A",
    apiTitle: "Bayanin zaɓe a buɗe ga kowa a yau",
    apiDesc:
      "'Yan jarida, masu sa ido, da injiniyoyi za su iya samun bayanan rumfunan zaɓe, jam'iyyu, da jerin 'yan takara kai tsaye ta /api/v1.",
    apiAdapterPrefix: "TSARIN BAYANAI:",
    apiOpenJson: "BUƊE JSON",
    apiEp1Desc: "Dukkan Jihohi 36 na Najeriya + FCT tare da lambobin INEC da jimillar rumfuna",
    apiEp2Desc: "Ƙananan Hukumomi da aka tace ta lambar Jiha",
    apiEp3Desc: "Gundumomi / Wards da aka haɗa da mazaɓun Sanata da Majalisar Wakilai",
    apiEp4Desc: "Neman Rumfar Zaɓe nan take ta lambar INEC ko sunan wuri",
    apiEp5Desc: "Dukkan jam'iyyun siyasar da INEC ta yi wa rajista",
    apiEp6Desc: "Jerin 'yan takara masu ɗauke da sauye-sauye da umarnin kotu",
    sdgEyebrow: "DAIDAI DA MANUFAR CIGABA MAI ƊOREWA TA MAJALISAR ƊINKIN DUNIYA (SDG)",
    sdgTitle: "Ƙarfafa zaɓe mai 'yanci, adalci, da tabbatacciyar shaida a Najeriya",
    sdgDesc:
      "Ta hanyar ba kowane ɗan ƙasa a dukkan rumfunan zaɓe 176,846 hanyar adana sakamako cikin harsuna biyar da tsaro mai ƙarfi, VoteTrace Nigeria tana cika manufofin SDG guda biyar.",
    sdgPartnerCta: "Haɗin Gwiwa da Tallafin Aiki",
    sdg16Code: "SDG 16",
    sdg16Badge: "BABBAR MANUFA · 16.1, 16.5, 16.6, 16.7, 16.10",
    sdg16Title: "Zaman Lafiya, Adalci da Cibiyoyi Masu Ƙarfi",
    sdg16Desc:
      "Adana hoton Form EC8A da akara SHA-256 da Merkle yana ƙarfafa gaskiyar cibiyoyi (16.6), faɗaɗa sa idon jama'a (16.7), buɗe samun sahihin bayani (16.10), hana maguɗi (16.5), da rage tashin hankalin jita-jita (16.1).",
    sdg10Code: "SDG 10",
    sdg10Badge: "MANUFA 10.2",
    sdg10Title: "Rage Rashin Daidaito",
    sdg10Desc:
      "Tallafin harsuna 5 (Turanci, Hausa, Yorùbá, Igbo, da Pidgin) tare da tsarin waya mai sauƙin data yana bai wa mazauna karkara da birni daidaitacciyar damar sa ido.",
    sdg17Code: "SDG 17",
    sdg17Badge: "MANUFA 17.16 DA 17.17",
    sdg17Title: "Haɗin Gwiwa Don Cimma Manufofi",
    sdg17Desc:
      "Tsarin abokan hulɗa yana haɗa ƙungiyoyin farar hula na gida, masu sa ido na ƙasa da ƙasa, 'yan jarida, da masu bincike a ƙarƙashin ƙa'idar rashin banbanci.",
    sdg9Code: "SDG 9",
    sdg9Badge: "MANUFA 9.C",
    sdg9Title: "Masana'antu, Ƙirƙira da Kayan Aiki",
    sdg9Desc:
      "Buɗaɗɗen tsarin fasahar jama'a ba tare da AI ba wanda aka gina don jure matsalolin hanyar sadarwa a ranar zaɓe a Najeriya.",
    sdg5Code: "SDG 5",
    sdg5Badge: "MANUFA 5.5",
    sdg5Title: "Daidaiton Jinsi",
    sdg5Desc:
      "Tsarin rahoto mai kare sirri bisa dokar NDPA yana sauƙaƙe wa mata da matasa shiga aikin sa ido a rumfunan zaɓe cikin aminci.",
  },
  yo: {
    heroBadge: "ÌDÌBÒ GBOGBOGBÒ NÀÌJÍRÍÀ 2027",
    heroSubBadge: "ÌPAMỌ́ Ẹ̀RÍ ARÁÀLÚ ÀTI ÀYẸ̀WÒ ÒTÍTỌ́",
    heroEyebrow:
      "Àkọsílẹ̀ Ìbùdó Ìdìbò Aládàáni àti Àyẹ̀wò Àkópọ̀ Èsì Ìdìbò",
    heroHeadlinePart1: "GBOGBO ÌBÙDÓ ÌDÌBÒ.",
    heroHeadlineHighlight: "GBOGBO ÈSÌ.",
    heroHeadlinePart2: "GBOGBO ÀKỌSÍLẸ̀.",
    heroDescription:
      "Nígbà tí Olùdarí Ìdìbò bá kéde èsì ní èyíkéyìí nínú àwọn ìbùdó ìdìbò 176,846 ní Nàìjíríà, àwọn aráàlú lè kọ àwọn nọ́ńbà sílẹ̀, tọ́jú àwòrán Form EC8A pẹ̀lú ààbò, kí wọ́n sì fi wé èsì INEC.",
    heroSearchPlaceholder:
      "Wá nọ́ńbà Ìbùdó Ìdìbò (fún àpẹẹrẹ 24-08-05-012) tàbí ibi (Falomo, Wuse, Jakara)...",
    heroSearchButton: "WÁ NÍNÚ ÀKỌSÍLẸ̀",
    heroBrowseStates: "WO ÌPÍNLẸ̀ 36 + FCT",
    heroPartiesLink: "ÀWỌN ẸGBẸ́ ÒṢÈLÚ",
    heroCandidatesLink: "Ìdìbò 2027 àti Àwọn Olùdíje",
    charterEyebrow: "ÀDÉHÙN ÀÌLÀÌṢOJU",
    charterTitle:
      "A kọ́ ọ láti tọ́jú ẹ̀rí òtítọ́, kì í ṣe láti kéde olùborí ìdìbò.",
    charterBullet1:
      "Kò kéde tàbí sọtẹ́lẹ̀ ẹni tó borí láti inú ìròyìn aráàlú.",
    charterBullet2:
      "Àyẹ̀wò àwọn olùyẹ̀wò kò yí nọ́ńbà tí aráàlú kọ sílẹ̀ padà.",
    charterBullet3:
      "A kò pa àwọn ìròyìn tó ní ìyàtọ̀ tàbí ti ènìyàn díẹ̀ rẹ́ rárá.",
    bentoPuLabel: "ÀWỌN ÌBÙDÓ ÌDÌBÒ ORÍLẸ̀-ÈDÈ",
    bentoPuSub: "ÌWÉ ÀKỌSÍLẸ̀ INEC",
    bentoWardsLabel: "ÀWỌN ÀGBÈGBÈ / WARDS",
    bentoWardsSub: "NÍ ÌJỌBA ÌBÍLẸ̀ {count}",
    bentoFederationLabel: "GBOGBO ORÍLẸ̀-ÈDÈ",
    bentoFederationSub: "SẸ́NẸ́TÌ 109 · AṢÒFIN 360 · ÌPÍNLẸ̀ 993",
    bentoPartiesLabel: "ÀTÒKỌ ẸGBẸ́",
    bentoPartiesSub: "ÀWỌN ẸGBẸ́ ÒṢÈLÚ TÍ A FORÚKỌSÍLẸ̀",
    streamEyebrow: "ÀTÒKỌ Ẹ̀RÍ · BÍ VOTETRACE ṢE Ń YẸ GBOGBO ÌWÉ WÒ",
    streamTitle:
      "Láti ìkéde ìbùdó ìdìbò títí dé ìfiwéra èsì gbogbogbò",
    streamDesc:
      "Gbogbo ìfìránṣẹ́ ni a ń tò sórí àkọsílẹ̀ ààbò tí a kò lè yí padà. A ń ṣe ìdánilójú SHA-256 àti àyẹ̀wò ènìyàn láìsí yíyípadà ẹ̀rí àkọ́kọ́.",
    stream1Time: "14:42 WAT · PU 24-08-05-012",
    stream1Kicker: "ÌPÈLÈ 01 · ÌFÌRÁNṢẸ́ ARÁÀLÚ ÀTI ÌWÉ Ẹ̀RÍ",
    stream1Headline:
      "Olùdarí Ìdìbò kéde Form EC8A ní Ilé-ìwé Alákọ̀ọ́bẹ̀rẹ̀ St. Georges, Falomo II",
    stream1Deck:
      "Aráàlú tó forúkọsílẹ̀ tẹ nọ́ńbà èsì ẹgbẹ́ kọ̀ọ̀kan sílẹ̀, ó sì ya àwòrán Form EC8A. Ètò ṣe kóòdù SHA-256 kí ó tó ránṣẹ́; a sì tì í mọ́ ibi ìpamọ́ pẹ̀lú ìwé ẹ̀rí lẹ́sẹ̀kẹsẹ̀.",
    stream1Hash: "SHA-256: 9f84c2e1...d047b81a",
    stream2Time: "14:43 WAT · ÀYẸ̀WÒ ÒMÌNIRA",
    stream2Kicker: "ÌPÈLÈ 02 · ÀYẸ̀WÒ ÈNÌYÀN LỌ́TỌ̀ + ÒFIN ÌDÌBÒ",
    stream2Headline:
      "Àwọn olùyẹ̀wò òmìnira ka àwòrán ìwé èsì láìrí nọ́ńbà àkọ́kọ́",
    stream2Deck:
      "Àwọn olùyẹ̀wò kọ nọ́ńbà láti inú àwòrán lọ́tọ̀ nígbà tí òfin Ìdìbò ń ṣàyẹ̀wò àpapọ̀ ìbò àti àṣejù ìbò láìpa ìròyìn kankan rẹ́.",
    stream2Hash: "Ọ̀NÀ: ÀYẸ̀WÒ LỌ́TỌ̀ + DCT PHASH",
    stream3Time: "15:19 WAT · ÀWÒRÁN Ọ̀TỌ̀Ọ̀TỌ̀ 14",
    stream3Kicker: "ÌPÈLÈ 03 · ÌBÁRADỌ́GBA LÁÀÁRÍN ÀWỌN ẸLẸ́RÌÍ",
    stream3Headline:
      "Àwòrán 14 láti igun ọ̀tọ̀ọ̀tọ̀ fìdí èsì kan náà múlẹ̀; àtúnránṣẹ́ WhatsApp 9 di ìdì kan",
    stream3Deck:
      "Ìdánimọ̀ àwòrán pHash ń dènà kí àwòrán kan náà tó tàn kálẹ̀ má ṣe di èèyàn púpọ̀. Àwọn ìròyìn tí kò dọ́gba wà ní ìpamọ́ fún àyẹ̀wò títí láé.",
    stream3Hash: "ÌDÌ: 14 ÒMÌNIRA · ÌBÁRADỌ́GBA: 100%",
    stream4Time: "21:05 WAT · ÌFIWÉRA ÈSÌ INEC",
    stream4Kicker: "ÌPÈLÈ 04 · ÀFIWÉ PẸ̀LÚ ÀKỌSÍLẸ̀ INEC",
    stream4Headline:
      "Àfiwé láti Ìbùdó (EC8A), Àgbègbè (EC8B), Ìjọba Ìbílẹ̀ (EC8C), Ìpínlẹ̀ àti Orílẹ̀-èdè",
    stream4Deck:
      "Nígbà tí INEC bá tẹ èsì jáde, VoteTrace ń fi nọ́ńbà ẹgbẹ́ kọ̀ọ̀kan wéra, ó sì ń ṣẹ̀dá ìròyìn ìyàtọ̀ pẹ̀lú ẹ̀rí Merkle + RFC 3161 láìpè ẹnikẹ́ni ní olè tàbí kéde olùborí.",
    stream4Hash: "ÌTỌ́KASÍ: DSC-2027-LA-000104 · Ẹ̀WỌN ÀYẸ̀WÒ TÌ MỌ́",
    capabilitiesEyebrow: "AGBÁRA ÌPÌLẸ̀ṢẸ̀",
    capabilitiesTitle: "A ṣe é fún ipò ọjọ́ ìdìbò ní Nàìjíríà",
    capabilitiesLink: "YẸ ÀWỌN ÀPẸẸRẸ ÌWÉ ÌDÌBÒ WÒ",
    cap1Kicker: "Ọ̀NÀ MẸ́TA FÚN ÌFÌRÁNṢẸ́",
    cap1Title: "Kíkọ Nọ́ńbà, Yíya Àwòrán, tàbí Méjèèjì",
    cap1Desc:
      "Fi nọ́ńbà ẹgbẹ́ ránṣẹ́ nìkan, gbé àwòrán JPEG/PNG/HEIC/PDF sókè nìkan, tàbí ṣe méjèèjì (èyí tó dára jù) pẹ̀lú ìpamọ́ IndexedDB nígbà tí kò bá sí ìkànnì.",
    cap2Kicker: "ÒTÍTỌ́ Ẹ̀RÍ ÀTI ÀÀBÒ ÀṢÍRÍ",
    cap2Title: "Ìpamọ́ Ọdún 7 àti Ààbò Òfin NDPA",
    cap2Desc:
      "A ń tì ẹ̀rí mọ́ ibi ìpamọ́ tí kò ṣe é yí padà pẹ̀lú àmì Merkle + RFC 3161. A ń yọ gbogbo àlàyé ẹ̀rọ kúrò lórí àwòrán gbogbogbò, a sì ń pa GPS rẹ́ lẹ́yìn ọjọ́ 90.",
    cap3Kicker: "ÌSỌ̀RÍ ÌDÌBÒ 5",
    cap3Title: "Àpẹẹrẹ Ìwé Ìdìbò Tó Bá Agbègbè Mu",
    cap3DescTemplate:
      "Ó ń ṣètìlẹ́yìn fún {categories} pẹ̀lú àwọn ìwé Form EC8A tó ń gbé àwọn ẹgbẹ́ tó ń díje ní àgbègbè náà nìkan jáde.",
    zonesEyebrow: "ÀKỌSÍLẸ̀ ILẸ̀ ÌDÌBÒ ORÍLẸ̀-ÈDÈ",
    zonesTitle: "Pípín Ìjọba Àpapọ̀ INEC (Gbogbo Agbègbè 6)",
    zonesButton: "ṢÍ OLÙṢÀWÁRÍ ÌBÙDÓ ÌDÌBÒ",
    zoneStatesLabel: "ÌPÍNLẸ̀ {count}",
    zoneSubStatsTemplate: "ÌBÙDÓ ÌDÌBÒ · ÌJỌBA ÌBÍLẸ̀ {lgas} · ÀGBÈGBÈ {wards}",
    apiEyebrow: "API GBOGBOGBÒ",
    apiTitle: "Àwọn ojú-ọ̀nà dátà ìdìbò wà ní ṣíṣí lónìí",
    apiDesc:
      "Àwọn akọ̀ròyìn, olùṣọ́ ìdìbò, àti onímọ̀ ẹ̀rọ lè rí dátà ìbùdó ìdìbò, ẹgbẹ́ òṣèlú, àti olùdíje gbà tààrà láti /api/v1.",
    apiAdapterPrefix: "ÈTÒ DÁTÀ:",
    apiOpenJson: "ṢÍ JSON",
    apiEp1Desc: "Gbogbo Ìpínlẹ̀ 36 + FCT pẹ̀lú kóòdù INEC àti àpapọ̀ ìbùdó ìdìbò",
    apiEp2Desc: "Àwọn Ìjọba Ìbílẹ̀ tí a tò nípasẹ̀ nọ́ńbà Ìpínlẹ̀",
    apiEp3Desc: "Àwọn Àgbègbè / Wards tó so mọ́ Sẹ́nẹ́tì àti Ilé Aṣòfin",
    apiEp4Desc: "Ṣíṣàwárí Ìbùdó Ìdìbò lẹ́sẹ̀kẹsẹ̀ nípasẹ̀ kóòdù INEC tàbí orúkọ ibi",
    apiEp5Desc: "Gbogbo àwọn ẹgbẹ́ òṣèlú tí INEC forúkọsílẹ̀",
    apiEp6Desc: "Àkọsílẹ̀ olùdíje pẹ̀lú àyípadà àti àṣẹ ilé-ẹjọ́",
    sdgEyebrow: "ÌBÁMU PẸ̀LÚ ÀWỌN ÈRÒǸGBÀ ÌDÀGBÀSÓKÈ ÀGBÁYÉ (UN SDG)",
    sdgTitle: "Ìgbélárugẹ ìdìbò olómìnira, òdodo, àti ẹ̀rí tó ṣeé fìdí múlẹ̀ ní Nàìjíríà",
    sdgDesc:
      "Nípa fífún gbogbo aráàlú ní gbogbo ìbùdó ìdìbò 176,846 ní ọ̀nà ọ̀fẹ́, oní-èdè márùn-ún, àti aláàbò láti kọ èsì ìdìbò sílẹ̀, VoteTrace Nigeria ń ṣàṣeyọrí àwọn èròǹgbà UN SDG márùn-ún.",
    sdgPartnerCta: "Ìbáṣepọ̀ àti Ìfọwọ́sowọ́pọ̀ Owó Ìrànlọ́wọ́",
    sdg16Code: "SDG 16",
    sdg16Badge: "ÒPÓ PÀTÀKÌ · 16.1, 16.5, 16.6, 16.7, 16.10",
    sdg16Title: "Àlàáfíà, Ìdájọ́ Òdodo àti Àwọn Ilé-iṣẹ́ Alágbára",
    sdg16Desc:
      "Ìpamọ́ Form EC8A pẹ̀lú SHA-256 àti Merkle ń gbé ilé-iṣẹ́ òdodo lárugẹ (16.6), ń fẹ̀ ìkópa aráàlú gbòòrò (16.7), ń jẹ́ kí gbogbo ènìyàn rí ẹ̀rí òtítọ́ (16.10), ń dènà ìyípadà èsì (16.5), ó sì ń dín wàhálà òfófó ìdìbò kù (16.1).",
    sdg10Code: "SDG 10",
    sdg10Badge: "ÈRÒǸGBÀ 10.2",
    sdg10Title: "Dídín Àìdọ́gba Kù",
    sdg10Desc:
      "Ìtìlẹ́yìn èdè 5 (Gẹ̀ẹ́sì, Hausa, Yorùbá, Igbo, àti Pidgin) pẹ̀lú ètò fóònù tó ń lo dátà díẹ̀ fún àwọn ará ìgbèríko àti ìlú ńlá ní agbára ìkọsílẹ̀ kan náà.",
    sdg17Code: "SDG 17",
    sdg17Badge: "ÈRÒǸGBÀ 17.16 ÀTI 17.17",
    sdg17Title: "Ìfọwọ́sowọ́pọ̀ fún Àwọn Èròǹgbà",
    sdg17Desc:
      "Ojú-òpó àwọn alábàáṣepọ̀ ń so àwọn ẹgbẹ́ aráàlú abẹ́lé, àwọn olùṣọ́ ìdìbò àgbáyé, àwọn akọ̀ròyìn, àti àwọn olùwádìí pọ̀ lábẹ́ ìlànà àìlàìṣoju.",
    sdg9Code: "SDG 9",
    sdg9Badge: "ÈRÒǸGBÀ 9.C",
    sdg9Title: "Ilé-iṣẹ́, Ìmọ̀ Tuntun àti Àwọn Ọ̀nà Ìbánisọ̀rọ̀",
    sdg9Desc:
      "Ètò ìmọ̀-ẹ̀rọ gbogbogbòò tí kò lo AI, tó ṣeé yẹ̀ wò pẹ̀lú ìdánilójú cryptographic, tí a ṣe láti dúró ṣinṣin lọ́jọ́ ìdìbò ní Nàìjíríà.",
    sdg5Code: "SDG 5",
    sdg5Badge: "ÈRÒǸGBÀ 5.5",
    sdg5Title: "Ìdọ́gba Àkọ àti Abo",
    sdg5Desc:
      "Ìròyìn àṣírí tí ó tẹ̀lé òfin NDPA ń mú ìdènà kúrò kí àwọn obìnrin àti ọ̀dọ́ lè kópa láìsí ewu gẹ́gẹ́ bí olùṣọ́ ìbùdó ìdìbò.",
  },
  ig: {
    heroBadge: "NTỤLI AKA NAIJIRIA 2027",
    heroSubBadge: "NCHEBE IHE ÀKÀEBE NDỊ OBODO NA EZIOKWU",
    heroEyebrow:
      "Ndekọ Ebe Ntụli Aka Nke Ndị Obodo na Nnyocha Nchịkọta Nsonaazụ",
    heroHeadlinePart1: "EBE NTỤLI AKA Ọ BỤLA.",
    heroHeadlineHighlight: "NSONAAZỤ Ọ BỤLA.",
    heroHeadlinePart2: "NDEKỌ Ọ BỤLA.",
    heroDescription:
      "Mgbe onye isi ntụli aka kwupụtara ọnụ ọgụgụ n'ebe ntụli aka ọ bụla n'ime ebe 176,846 na Naịjirịa, ndị obodo nwere ike idepụta ọnụ ọgụgụ ahụ, chekwaa foto Form EC8A n'ebe nchekwa echedoro, ma tụlee ya na mbipụta INEC.",
    heroSearchPlaceholder:
      "Chọọ koodu Ebe Ntụli Aka (dịka 24-08-05-012) ma ọ bụ ebe (Falomo, Wuse, Jakara)...",
    heroSearchButton: "CHỌỌ NA NDEKỌ",
    heroBrowseStates: "LEE STEETI 36 + FCT",
    heroPartiesLink: "ÒTÙ NDỌRỌNDỌRỌ",
    heroCandidatesLink: "Ntụli Aka 2027 na Ndị Na-azọ Ọkwa",
    charterEyebrow: "NKWA ENWEGHỊ MMASỊ",
    charterTitle:
      "E wuru ya iji chekwaa ezi ihe àkàebe, ọ bụghị ikwupụta onye meriri.",
    charterBullet1:
      "Ọ dịghị mgbe ọ na-ekwupụta ma ọ bụ buo amụma onye meriri site n'akụkọ ndị obodo.",
    charterBullet2:
      "Nnyocha ndị nleba anya anaghị ehichapụ ọnụ ọgụgụ ndị obodo tinyere.",
    charterBullet3:
      "A naghị ehichapụ akụkọ ndị nwere ndịche ma ọ bụ nke ndị pere mpe.",
    bentoPuLabel: "EBE NTỤLI AKA NA MBA",
    bentoPuSub: "NDEKỌ INEC NKE ỌHA",
    bentoWardsLabel: "OGBE / WARDS",
    bentoWardsSub: "N'ỌKPỤRỤ ỌCHỊCHỊ {count}",
    bentoFederationLabel: "MGBASA MBA",
    bentoFederationSub: "SẸNẸTỊ 109 · ỤLỌ NNỌCHITEANYA 360 · STEETI 993",
    bentoPartiesLabel: "NDEKỌ ÒTÙ NDỌRỌNDỌRỌ",
    bentoPartiesSub: "ÒTÙ NDỌRỌNDỌRỌ E DEBANYERE AHA",
    streamEyebrow: "USORO IHE ÀKÀEBE · OTU VOTETRACE SI ENYOCHA AKWỤKWỌ Ọ BỤLA",
    streamTitle:
      "Site na nkwupụta ebe ntụli aka ruo na ntụle nchịkọta",
    streamDesc:
      "A na-edobe akụkọ ọ bụla na ndekọ echedoro nke a naghị agbanwe. A na-enyocha SHA-256 na nnyocha mmadụ n'enweghị mgbanwe n'ihe àkàebe mbụ.",
    stream1Time: "14:42 WAT · PU 24-08-05-012",
    stream1Kicker: "NZỌỤKWỤ 01 · NNYEFE NDỊ OBODO NA AKWỤKWỌ NNATA",
    stream1Headline:
      "Onye isi ntụli aka kwupụtara Form EC8A na St. Georges Primary School, Falomo II",
    stream1Deck:
      "Onye obodo nwere akaụntụ na-etinye vootu òtù ọ bụla ma see foto Form EC8A. Kọmputa na-emepụta akara SHA-256 tupu eziga ya; a na-akpọchi foto mbụ ozugbo ma nye akwụkwọ nnata.",
    stream1Hash: "SHA-256: 9f84c2e1...d047b81a",
    stream2Time: "14:43 WAT · NNYOCHA NKE ONWE",
    stream2Kicker: "NZỌỤKWỤ 02 · NDEGHARỊ NDỊ NNYOCHA + IWU NTỤLI AKA",
    stream2Headline:
      "Ndị nnyocha nọọrọ onwe ha na-edegharị akwụkwọ nsonaazụ n'ahụghị ọnụ ọgụgụ mbụ",
    stream2Deck:
      "Ndị nnyocha na-agụ foto akwụkwọ nsonaazụ mgbe iwu Electoral Act na-elele nchikọta vootu n'ewepụghị akụkọ ọ bụla.",
    stream2Hash: "ỤZỌ: NDEGHARỊ ABỤỌ + DCT PHASH",
    stream3Time: "15:19 WAT · FOTO 14 DỊ ICHE",
    stream3Kicker: "NZỌỤKWỤ 03 · NKWENYE SITE N'ÀKÀEBE DỊ ICHE",
    stream3Headline:
      "Foto 14 sitere n'akụkụ dị iche kwadoro otu ọnụ ọgụgụ ahụ; foto WhatsApp 9 ghọrọ otu ìgwè",
    stream3Deck:
      "Nnyocha pHash na-egbochi nṅomi otu foto e kesara na soshal midia ịgụ dịka ọtụtụ ndị àmà. Akụkọ dị iche na-adịgide maka nnyocha.",
    stream3Hash: "ÌGWÈ: 14 DỊ ICHE · NKWENYE: 100%",
    stream4Time: "21:05 WAT · NTỤLE NCHỊKỌTA INEC",
    stream4Kicker: "NZỌỤKWỤ 04 · NTỤLE NA MBIPỤTA INEC",
    stream4Headline:
      "Ntụle n'ọkwa Ebe Ntụli Aka (EC8A), Ogbe (EC8B), Ọkpụrụ Ọchịchị (EC8C), Steeti na Mba",
    stream4Deck:
      "Mgbe INEC bipụtara nsonaazụ, VoteTrace na-atụle ọnụ ọgụgụ òtù ọ bụla ma wepụta akụkọ ndịche nwere ihe àkàebe Merkle + RFC 3161 n'ekwughị na e mere wayo.",
    stream4Hash: "NDEKỌ: DSC-2027-LA-000104 · EGBOCHIRI USORO",
    capabilitiesEyebrow: "IKE USORO A",
    capabilitiesTitle: "E mere ya maka ọnọdụ ụbọchị ntụli aka na Naịjirịa",
    capabilitiesLink: "LEE USORO AKWỤKWỌ NTỤLI AKA",
    cap1Kicker: "ỤZỌ ATỌ NKE NNYEFE",
    cap1Title: "Ịtinye Ọnụ Ọgụgụ, Foto, ma ọ bụ Ha Abụọ",
    cap1Desc:
      "Ziga ọnụ ọgụgụ òtù naanị, tinye foto JPEG/PNG/HEIC/PDF naanị, ma ọ bụ jikọta ha abụọ (kachasị mma) na nchekwa IndexedDB mgbe intanetị adịghị.",
    cap2Kicker: "NCHEBE IHE ÀKÀEBE NA NZUZO",
    cap2Title: "Nkpọchi Afọ 7 na Nchekwa Iwu NDPA",
    cap2Desc:
      "A na-akpọchi ihe àkàebe n'ebe nchekwa pụrụ iche nwere akara Merkle + RFC 3161. A na-ewepụ ozi ngwaọrụ na foto ọha, ma hichapụ GPS mgbe ụbọchị 90 gasịrị.",
    cap3Kicker: "ỤDỊ NTỤLI AKA 5",
    cap3Title: "Akwụkwọ Ntụli Aka Dịka Mpaghara Si Dị",
    cap3DescTemplate:
      "Ọ na-akwado {categories} site n'iji akwụkwọ Form EC8A na-egosi naanị òtù na-azọ ọkwa n'ebe ahụ.",
    zonesEyebrow: "NDEKỌ ALA NTỤLI AKA MBA",
    zonesTitle: "Nkewa INEC Nke Mba (Mpaghara 6 Niile)",
    zonesButton: "MEPEE NCHỌTA EBE NTỤLI AKA",
    zoneStatesLabel: "STEETI {count}",
    zoneSubStatsTemplate: "EBE NTỤLI AKA · ỌKPỤRỤ ỌCHỊCHỊ {lgas} · OGBE {wards}",
    apiEyebrow: "API ỌHA",
    apiTitle: "Oghere data ntụli aka dị ndụ taa",
    apiDesc:
      "Ndị nta akụkọ, ndị nlekọta ọha, na ndị injinia nwere ike ịnweta ndekọ ebe ntụli aka, òtù ndọrọndọrọ, na ndị na-azọ ọkwa ozugbo site na /api/v1.",
    apiAdapterPrefix: "NGWA DATA:",
    apiOpenJson: "MEPEE JSON",
    apiEp1Desc: "Steeti 36 niile nke Naịjirịa + FCT nwere koodu INEC na ọnụ ọgụgụ ebe ntụli aka",
    apiEp2Desc: "Ọkpụrụ Ọchịchị e kewapụtara site na nọmba Steeti",
    apiEp3Desc: "Ogbe / Wards ejikọtara na mpaghara Sẹnetị na Ụlọ Nnọchiteanya",
    apiEp4Desc: "Ọchụchọ Ebe Ntụli Aka ozugbo site na koodu INEC ma ọ bụ aha ebe",
    apiEp5Desc: "Òtù ndọrọndọrọ ọchịchị niile INEC debanyere aha",
    apiEp6Desc: "Ndekọ ndị na-azọ ọkwa nwere mgbanwe na iwu ụlọ ikpe",
    sdgEyebrow: "NKWADO EBUMNUCHE MMEPE NKE MBA ỤWA (UN SDG)",
    sdgTitle: "Ịkwalite ntụli aka ziri ezi, nwere onwe, na ihe àkàebe doro anya na Naịjirịa",
    sdgDesc:
      "Site n'inye nwa amaala ọ bụla n'ebe ntụli aka 176,846 niile ụzọ efu, n'asụsụ ise, na nke echedoro iji dekọọ nsonaazụ, VoteTrace Nigeria na-akwado ebumnuche UN SDG ise.",
    sdgPartnerCta: "Mmekọrịta na Ajụjụ Enyemaka Ego",
    sdg16Code: "SDG 16",
    sdg16Badge: "ISIOKWU PỤRỤ ICHE · 16.1, 16.5, 16.6, 16.7, 16.10",
    sdg16Title: "Udo, Ikpe Ziri Ezi na Ụlọ Ọrụ Sịrị Ike",
    sdg16Desc:
      "Ndekọ Form EC8A nwere akara SHA-256 na Merkle na-ewulite ụlọ ọrụ doro anya (16.6), na-agbasa nsonye ndị obodo (16.7), na-enye ohere ọha ịnweta eziokwu (16.10), na-egbochi wayo (16.5), ma na-ebelata ime ihe ike sitere n'asịrị (16.1).",
    sdg10Code: "SDG 10",
    sdg10Badge: "EBUMNUCHE 10.2",
    sdg10Title: "Mbelata Ịkpa Ókè",
    sdg10Desc:
      "Nkwado asụsụ 5 (Bekee, Hausa, Yorùbá, Igbo, na Pidgin) na ekwentị na-adịghị eri ọtụtụ data na-enye ndị ime obodo na ndị obodo ukwu otu ike ndekọ ntụli aka.",
    sdg17Code: "SDG 17",
    sdg17Badge: "EBUMNUCHE 17.16 NA 17.17",
    sdg17Title: "Mmekọrịta Maka Ebumnuche",
    sdg17Desc:
      "Ebe ọrụ ndị mmekọ na-ejikọta òtù obodo, ndị nlekọta mba ụwa, ndị nta akụkọ, na ndị nchọpụta n'okpuru ụkpụrụ enweghị mmasị.",
    sdg9Code: "SDG 9",
    sdg9Badge: "EBUMNUCHE 9.C",
    sdg9Title: "Ụlọ Ọrụ, Nchepụta Ọhụrụ na Ngwa Ọrụ",
    sdg9Desc:
      "Ngwa teknụzụ ọha mepere emepe na-enweghị AI, nke nwere nchebe cryptographic e wuru ka ọ rụọ ọrụ nke ọma n'ọnọdụ netwọk ụbọchị ntụli aka na Naịjirịa.",
    sdg5Code: "SDG 5",
    sdg5Badge: "EBUMNUCHE 5.5",
    sdg5Title: "Ịha Nha N'etiti Nwoke na Nwaanyị",
    sdg5Desc:
      "Nnyefe akụkọ na-echebe nzuzo dịka iwu NDPA si dị na-ewepụ ihe mgbochi ka ụmụ nwaanyị na ndị ntorobịa nwee ike isonye n'enweghị egwu dịka ndị nlekọta ebe ntụli aka.",
  },
  pcm: {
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
    bentoWardsSub: "ACROSS {count} LOCAL GOVERNMENTS",
    bentoFederationLabel: "ALL NIGERIA COVERAGE",
    bentoFederationSub: "109 SENATE · 360 REPS · 993 STATE CONST.",
    bentoPartiesLabel: "BALLOT DIRECTORY",
    bentoPartiesSub: "REGISTERED POLITICAL PARTIES",
    streamEyebrow: "EVIDENCESTREAM · HOW VOTETRACE DEY CHECK EVERY SHEET",
    streamTitle:
      "From polling-unit announcement reach collation comparison",
    streamDesc:
      "Every report dey enter permanent cryptographic timeline. We lock your upload first before human double-check, duplicate check, and official INEC comparison run without touching original evidence.",
    stream1Time: "14:42 WAT · PU 24-08-05-012",
    stream1Kicker: "STEP 01 · CITIZEN SNAP & RECEIPT",
    stream1Headline:
      "Presiding Officer announce Form EC8A for St. Georges Primary School, Falomo II",
    stream1Deck:
      "Registered citizen type the announced party votes and snap signed Form EC8A photo. Browser calculate SHA-256 fingerprint before upload; server lock the original photo sharp-sharp and give verifiable receipt.",
    stream1Hash: "SHA-256: 9f84c2e1...d047b81a",
    stream2Time: "14:43 WAT · INDEPENDENT CHECK",
    stream2Kicker: "STEP 02 · BLIND DOUBLE-ENTRY + ELECTORAL RULES",
    stream2Headline:
      "Independent reviewers copy figures from sheet without seeing citizen numbers",
    stream2Deck:
      "Independent reviewers type the figures from the photo while Electoral Act arithmetic rules check totals and over-voting without touching or deleting any report.",
    stream2Hash: "METHOD: BLIND DOUBLE-ENTRY + DCT PHASH",
    stream3Time: "15:19 WAT · 14 INDEPENDENT PHOTOS",
    stream3Kicker: "STEP 03 · INDEPENDENT WITNESS CONFIRMATION",
    stream3Headline:
      "14 different phone angles confirm the same result; 9 WhatsApp forwards merge into 1",
    stream3Deck:
      "Image fingerprinting (pHash) stop viral social-media reshares from pretending to be many witnesses. Different or small reports still stay visible forever.",
    stream3Hash: "GROUPS: 14 INDEPENDENT · MATCH: 100%",
    stream4Time: "21:05 WAT · OFFICIAL INEC COMPARISON",
    stream4Kicker: "STEP 04 · COMPARE WITH INEC FIGURES",
    stream4Headline:
      "Automatic comparison across Polling Unit (EC8A), Ward (EC8B), LGA (EC8C), State & National",
    stream4Deck:
      "Once official INEC figures come out, VoteTrace compare party-by-party numbers and show factual difference dossier with Merkle + RFC 3161 proof without calling winner or alleging fraud.",
    stream4Hash: "REF: DSC-2027-LA-000104 · CHAIN LOCKED",
    capabilitiesEyebrow: "WETIN THE PLATFORM FIT DO",
    capabilitiesTitle: "Built specially for Nigeria election-day reality",
    capabilitiesLink: "CHECK ELECTION FORM TEMPLATES",
    cap1Kicker: "THREE WAYS TO REPORT",
    cap1Title: "Manual Typing, Photo, or Both Together",
    cap1Desc:
      "Send party figures alone, upload JPEG/PNG/HEIC/PDF photo alone, or do both together (best option) for faster check with automatic offline queue when network bad.",
    cap2Kicker: "EVIDENCE LOCK & PRIVACY PROTECTION",
    cap2Title: "7-Year Evidence Lock & NDPA Privacy",
    cap2Desc:
      "Confirmed proof dey stay inside locked storage with Merkle + RFC 3161 timestamp. Public copy strip all phone metadata, and encrypted GPS go clear after 90 days unless court hold dey.",
    cap3Kicker: "5 ELECTION CATEGORIES",
    cap3Title: "Smart Ballot & Result Templates",
    cap3DescTemplate:
      "Supports {categories} with Form EC8A templates wey show only parties wey dey contest that constituency.",
    zonesEyebrow: "NIGERIA ELECTION GEOGRAPHY DATABASE",
    zonesTitle: "Official INEC Breakdown (All 6 Geopolitical Zones)",
    zonesButton: "OPEN POLLING UNIT FINDER",
    zoneStatesLabel: "{count} STATES",
    zoneSubStatsTemplate: "POLLING UNITS · {lgas} LGAS · {wards} WARDS",
    apiEyebrow: "OPEN PUBLIC API",
    apiTitle: "Open election reference data dey live today",
    apiDesc:
      "Journalists, civic observers, and engineers fit pull polling-unit hierarchy, registered parties, and 2027 candidate lists straight from /api/v1.",
    apiAdapterPrefix: "ACTIVE ADAPTER:",
    apiOpenJson: "OPEN JSON",
    apiEp1Desc: "All 36 Nigeria States + FCT with INEC codes & polling-unit totals",
    apiEp2Desc: "Local Government Areas filtered by State ID",
    apiEp3Desc: "Wards linked to Senatorial & House of Reps constituencies",
    apiEp4Desc: "Quick Polling-Unit search by INEC code or area name",
    apiEp5Desc: "All political parties wey INEC register",
    apiEp6Desc: "2027 candidate lists including substitutions & court orders",
    sdgEyebrow: "UN SUSTAINABLE DEVELOPMENT GOALS (SDG) ALIGNMENT",
    sdgTitle: "We dey push free, fair, and verifiable election for Nigeria",
    sdgDesc:
      "As we dey give every citizen across all 176,846 polling units free, 5-language, tamper-proof way to record announced result, VoteTrace Nigeria dey directly support five UN Sustainable Development Goals.",
    sdgPartnerCta: "Partner & Grant Enquiries",
    sdg16Code: "SDG 16",
    sdg16Badge: "MAIN GOAL · TARGETS 16.1, 16.5, 16.6, 16.7, 16.10",
    sdg16Title: "Peace, Justice & Strong Institutions",
    sdg16Desc:
      "Independent SHA-256 and Merkle-locked Form EC8A records dey build accountable institutions (16.6), open citizen participation (16.7), give everybody open access to truth (16.10), block result rigging (16.5), and reduce rumor violence (16.1).",
    sdg10Code: "SDG 10",
    sdg10Badge: "TARGET 10.2",
    sdg10Title: "Reduced Inequalities",
    sdg10Desc:
      "Full 5-language support (English, Hausa, Yorùbá, Igbo, and Pidgin) with low-data mobile design make sure village and city citizens get equal power to record results.",
    sdg17Code: "SDG 17",
    sdg17Badge: "TARGETS 17.16 & 17.17",
    sdg17Title: "Partnerships for the Goals",
    sdg17Desc:
      "Observer and Partner workspaces dey join Nigerian CSOs, international election observers, journalists, and researchers together under strict non-partisan rules.",
    sdg9Code: "SDG 9",
    sdg9Badge: "TARGET 9.C",
    sdg9Title: "Industry, Innovation & Infrastructure",
    sdg9Desc:
      "Open, zero-AI, cryptographically verifiable civic tech built to work even when Nigeria election-day network dey slow.",
    sdg5Code: "SDG 5",
    sdg5Badge: "TARGET 5.5",
    sdg5Title: "Gender Equality",
    sdg5Desc:
      "NDPA privacy-safe reporting with nickname identity dey remove fear so women and youth fit observe and verify polling units safely.",
  },
};
