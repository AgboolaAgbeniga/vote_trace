import type { SupportedLocale } from "./types.ts";

export interface CommonStrings {
  skipToContent: string;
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
  navAssistantDesc: string;
  navIntegrityDesc: string;
  navPollingUnitsDesc: string;
  navPartiesDesc: string;
  navCandidatesDesc: string;
  navReviewDesc: string;
  navOpsDesc: string;
  navPartners: string;
  navPartnersDesc: string;
  navAdmin: string;
  navAdminDesc: string;
  ctaSubmitResult: string;
  ctaSignIn: string;
  ctaSignUp: string;
  menuCivicTools: string;
  menuInecRegisters: string;
  menuStaffPortals: string;
  menuLiveTools: string;
  menuLanguage: string;
  neutralityBanner: string;
  footerSummary: string;
  footerMandate: string;
  footerCreditPrefix: string;
  footerCreditOrg: string;
  footerCreditSuffix: string;
  footerPlatformHeading: string;
  footerAccountHeading: string;
  footerSourceAuthority: string;
  footerGeoStats: string;
  footerPrivacyPolicy: string;
  footerTermsOfService: string;
  footerContact: string;
  statusNoSubmissions: string;
  statusSubmissionReceived: string;
  statusUnderVerification: string;
  statusCorroboratedEvidence: string;
  statusConflictingSubmissions: string;
  statusFlagGreen: string;
  inecBannerTitle: string;
  inecBannerBody: string;
  inecBannerButton: string;
  oauthContinueGoogle: string;
  oauthConnectingGoogle: string;
  copyShareLink: string;
  copyShareLinkDone: string;
  copyRefNo: string;
  copyRefNoDone: string;
  copySha256: string;
  copySha256Done: string;
  commonClearFilters: string;
  commonLoading: string;
  commonBack: string;
  commonUpdating: string;
}

export const COMMON_STRINGS: Record<SupportedLocale, CommonStrings> = {
  en: {
    skipToContent: "Skip to main content",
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
    navAssistantDesc: "Grounded Q&A with database citations",
    navIntegrityDesc: "Merkle checkpoints & offline bundle verifier",
    navPollingUnitsDesc: "176,846 INEC polling units & codes",
    navPartiesDesc: "Registered Nigerian political parties",
    navCandidatesDesc: "Published 2027 candidate lists",
    navReviewDesc: "Blind transcription & adjudication queue",
    navOpsDesc: "Election-Day health & sweeper command",
    navPartners: "OBSERVERS & PARTNERS",
    navPartnersDesc: "International missions, CSOs & party situation rooms",
    navAdmin: "ADMIN CONTROL ROOM",
    navAdminDesc: "Governance, reviewer queue & partner accreditation",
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
    footerCreditPrefix:
      "Official electoral data credit: All polling-unit directories, registered political-party listings, and published 2023/2027 candidate records are sourced from the ",
    footerCreditOrg: "Independent National Electoral Commission (INEC Nigeria)",
    footerCreditSuffix:
      ". VoteTrace Nigeria is an independent civic platform, not affiliated with INEC.",
    footerPlatformHeading: "PLATFORM",
    footerAccountHeading: "ACCOUNT & GOVERNANCE",
    footerSourceAuthority: "SOURCE AUTHORITY: INEC NIGERIA",
    footerGeoStats: "STATES + FCT: 37 · LGAS: 774 · WARDS: 8,809 · PUS: 176,846",
    footerPrivacyPolicy: "PRIVACY POLICY",
    footerTermsOfService: "TERMS OF SERVICE",
    footerContact: "CONTACT & SUPPORT",
    statusNoSubmissions: "NO SUBMISSIONS",
    statusSubmissionReceived: "SUBMISSION RECEIVED",
    statusUnderVerification: "UNDER VERIFICATION",
    statusCorroboratedEvidence: "CORROBORATED EVIDENCE",
    statusConflictingSubmissions: "CONFLICTING / IN REVIEW",
    statusFlagGreen: "OFFICIAL REGISTER",
    inecBannerTitle: "OFFICIAL DATA ATTRIBUTION · INEC NIGERIA",
    inecBannerBody:
      "All {datasetLabel} displayed on VoteTrace Nigeria are sourced from official public publications of the Independent National Electoral Commission (INEC Nigeria). VoteTrace Nigeria is an independent civic transparency platform and is not affiliated with or endorsed by INEC.",
    inecBannerButton: "INECNIGERIA.ORG",
    oauthContinueGoogle: "CONTINUE WITH GOOGLE",
    oauthConnectingGoogle: "CONNECTING TO GOOGLE...",
    copyShareLink: "COPY SHAREABLE LINK",
    copyShareLinkDone: "RECEIPT LINK COPIED",
    copyRefNo: "COPY REFERENCE NO",
    copyRefNoDone: "REF COPIED",
    copySha256: "COPY SHA-256",
    copySha256Done: "SHA-256 COPIED",
    commonClearFilters: "CLEAR FILTERS",
    commonLoading: "LOADING...",
    commonBack: "BACK",
    commonUpdating: "UPDATING...",
  },
  ha: {
    skipToContent: "Tsallaka zuwa ainihin shafi",
    navDashboard: "ALLON BAYANI",
    navDiscrepancies: "BAMBANCE-BAMBANCE",
    navAssistant: "MATAIMAKI",
    navMap: "TASWIRA",
    navPollingUnits: "RUMFUNAN ZAƁE",
    navParties: "JAM'IYYU",
    navCandidates: "'YAN TAKARA 2027",
    navIntegrity: "INGANCI",
    navReview: "BINCIKE",
    navExplore: "ƘARA GANI",
    navOps: "GUDANARWA",
    navAssistantDesc: "Tambayoyi da amsoshi masu tushen bayanai",
    navIntegrityDesc: "Alamomin Merkle da mai tantance kundin shaida",
    navPollingUnitsDesc: "Rumfunan zaɓen INEC 176,846 da lambobinsu",
    navPartiesDesc: "Jam'iyyun siyasar Najeriya masu rajista",
    navCandidatesDesc: "Jerin 'yan takarar zaɓen 2027 da aka buga",
    navReviewDesc: "Tantance takardu ba tare da sanin alkaluma ba",
    navOpsDesc: "Lafiyar tsarin ranar zaɓe da sa ido",
    navPartners: "MASU SA IDO DA ABOKAN AIKI",
    navPartnersDesc: "Ƙungiyoyin sa ido na duniya, CSOs da jam'iyyu",
    navAdmin: "ƊAKIN GUDANARWAR ADMIN",
    navAdminDesc: "Sahihanci, masu tantancewa da maɓallan API",
    ctaSubmitResult: "AIKA SAKAMAKO",
    ctaSignIn: "SHIGA",
    ctaSignUp: "YI RAJISTA",
    menuCivicTools: "KAYAN AIKI DA TANTANCEWA",
    menuInecRegisters: "RAJISTAR INEC TA HUKUMA",
    menuStaffPortals: "SHAFIN MA'AIKATA",
    menuLiveTools: "KAYAN ZAƁE KAI TSAYE",
    menuLanguage: "HARSHE",
    neutralityBanner:
      "VoteTrace Nigeria tana adana shaidar Form EC8A ta jama'a daban da sakamakon INEC kuma ba ta taɓa bayyana wanda ya lashe zaɓe ba.",
    footerSummary:
      "Dandalin jama'a mai zaman kansa na tattara sakamakon zaɓe, adana shaida da tsarin lambar sirri, da kwatanta sakamakon INEC na zaɓen Najeriya na 2027.",
    footerMandate:
      "ƘA'IDAR RASHIN NUNA BANBANCI: VOTETRACE BA TA BAYYANA WANDA YA LASHE ZAƁE BA. ANA ADANA KOWACE SHAIDA DOMIN DUBAWA GA JAMA'A.",
    footerCreditPrefix:
      "Tushen bayanan zaɓe na hukuma: Dukkan rumfunan zaɓe, jam'iyyun siyasa, da jerin 'yan takarar 2023/2027 sun fito ne daga ",
    footerCreditOrg: "Hukumar Zaɓe Mai Zaman Kanta ta Ƙasa (INEC Nigeria)",
    footerCreditSuffix:
      ". VoteTrace Nigeria dandali ne mai zaman kansa, ba ta haɗin gwiwa da INEC.",
    footerPlatformHeading: "DANDALI",
    footerAccountHeading: "ASUSUN MAI AMFANI DA DOKA",
    footerSourceAuthority: "TUSHEN BAYANAI: INEC NIGERIA",
    footerGeoStats: "JIHOHI + FCT: 37 · ƘANANAN HUKUMOMI: 774 · GUNDUMOMI: 8,809 · RUMFUNA: 176,846",
    footerPrivacyPolicy: "TSARIN KARE SIRRI",
    footerTermsOfService: "SHARUƊƊAN AMFANI",
    footerContact: "TUNTUƁA DA TAIMAKO",
    statusNoSubmissions: "BABU RAHOTO TUKUNA",
    statusSubmissionReceived: "AN KARƁI RAHOTO",
    statusUnderVerification: "ANA TANTANCEWA",
    statusCorroboratedEvidence: "SHAIDA MAI TABBACI",
    statusConflictingSubmissions: "SABANI / ANA BINCIKE",
    statusFlagGreen: "RAJISTAR HUKUMA",
    inecBannerTitle: "TUSHEN BAYANAI NA HUKUMA · INEC NIGERIA",
    inecBannerBody:
      "Dukkan {datasetLabel} da ke kan VoteTrace Nigeria sun fito ne daga wallafe-wallafen Hukumar Zaɓe Mai Zaman Kanta ta Ƙasa (INEC Nigeria). VoteTrace Nigeria dandalin gaskiya ne mai zaman kansa kuma ba ta ƙarƙashin INEC ba.",
    inecBannerButton: "INECNIGERIA.ORG",
    oauthContinueGoogle: "CI GABA DA GOOGLE",
    oauthConnectingGoogle: "ANA HAƊAWA DA GOOGLE...",
    copyShareLink: "KWAFI HANYAR RASIT",
    copyShareLinkDone: "AN KWAFI HANYAR RASIT",
    copyRefNo: "KWAFI LAMBAR SHAIDA",
    copyRefNoDone: "AN KWAFI LAMBA",
    copySha256: "KWAFI SHA-256",
    copySha256Done: "AN KWAFI SHA-256",
    commonClearFilters: "SHARE ZABEN TACEWA",
    commonLoading: "ANA LODAWA...",
    commonBack: "KOMA BAYA",
    commonUpdating: "ANA SABUNTAWA...",
  },
  yo: {
    skipToContent: "Fò lọ sí àkóónú pàtàkì",
    navDashboard: "PÁTÁKÓ ÌRÒYÌN",
    navDiscrepancies: "ÌYÀTỌ̀ ÈSÌ",
    navAssistant: "OLÙRÀNLỌ́WỌ́",
    navMap: "MÁÀPÙ",
    navPollingUnits: "ÌBÙDÓ ÌDÌBÒ",
    navParties: "ÀWỌN ẸGBẸ́",
    navCandidates: "ÀWỌN OLÙDÍJE 2027",
    navIntegrity: "ÒTÍTỌ́ Ẹ̀RÍ",
    navReview: "ÀYẸ̀WÒ",
    navExplore: "WÁDÌÍ",
    navOps: "ÌṢÀKÓSO",
    navAssistantDesc: "Ìbéèrè àti ìdáhùn pẹ̀lú ẹ̀rí ibi ìpamọ́ dátà",
    navIntegrityDesc: "Àmì Merkle àti olùdánilójú àpò ẹ̀rí lórí ayélujára",
    navPollingUnitsDesc: "Àwọn ìbùdó ìdìbò INEC 176,846 àti kóòdù wọn",
    navPartiesDesc: "Àwọn ẹgbẹ́ òṣèlú Nàìjíríà tí a forúkọsílẹ̀",
    navCandidatesDesc: "Àkójọ àwọn olùdíje ọdún 2027",
    navReviewDesc: "Àyẹ̀wò ìwé èsì láìrí nọ́ńbà tẹ́lẹ̀",
    navOpsDesc: "Ìṣàkóso ìlera ètò ní ọjọ́ ìdìbò",
    navPartners: "ÀWỌN OLÙṢỌ́ ÀTI ALÁBÀÁṢIṢẸ́",
    navPartnersDesc: "Àwọn olùṣọ́ àgbáyé, CSOs àti àwọn ẹgbẹ́ òṣèlú",
    navAdmin: "YÀRÁ ÌṢÀKÓSO ÀGBÀ",
    navAdminDesc: "Ìṣàkóso olùyẹ̀wò, ìfọwọ́sí àti bọ́tìnì API",
    ctaSubmitResult: "FI ÈSÌ RÁNṢẸ́",
    ctaSignIn: "WỌLÉ",
    ctaSignUp: "FORÚKỌSÍLẸ̀",
    menuCivicTools: "ÀWỌN IRINṢẸ́ ÀYẸ̀WÒ",
    menuInecRegisters: "ÌWÉ ÀKỌSÍLẸ̀ INEC",
    menuStaffPortals: "ÀWỌN OJÚ-ÌWÉ ÒṢÌṢẸ́",
    menuLiveTools: "IRINṢẸ́ ÌDÌBÒ LỌ́WỌ́LỌ́WỌ́",
    menuLanguage: "ÈDÈ",
    neutralityBanner:
      "VoteTrace Nigeria ń tọ́jú ẹ̀rí Form EC8A àwọn aráàlú lọ́tọ̀ kúrò lára èsì INEC, kò sì kéde ẹni tó borí nínú ìdìbò rárá.",
    footerSummary:
      "Ibi àkọsílẹ̀ èsì ìdìbò aládàáni fún àwọn aráàlú, ìpamọ́ ẹ̀rí pẹ̀lú ààbò kóòdù, àti ìfiwéra èsì INEC fún Ìdìbò Gbogbogbò Nàìjíríà 2027.",
    footerMandate:
      "ÒFIN ÀÌLÀÌṢOJU: VOTETRACE KÒ KÉDE ẸNI TÓ BORÍ NÍNÚ ÌDÌBÒ RÁRÁ. GBOGBO ÀKỌSÍLẸ̀ WÀ NÍ ÌPAMỌ́ FÚN ÀYẸ̀WÒ GBOGBO ÈNÌYÀN.",
    footerCreditPrefix:
      "Ìpilẹ̀ṣẹ̀ dátà ìdìbò: Gbogbo ìbùdó ìdìbò, ẹgbẹ́ òṣèlú, àti àkọsílẹ̀ olùdíje 2023/2027 wá láti ọ̀dọ̀ ",
    footerCreditOrg: "Àjọ Ìdìbò Orílẹ̀-èdè Nàìjíríà (INEC Nigeria)",
    footerCreditSuffix:
      ". VoteTrace Nigeria jẹ́ pẹpẹ aráàlú aládàáni, kò sí lábẹ́ INEC.",
    footerPlatformHeading: "ÌPÌLẸ̀ṢẸ̀",
    footerAccountHeading: "ÀKÁWỌ́NTÌ ÀTI ÌṢÀKÓSO",
    footerSourceAuthority: "ORÍSUN DÁTÀ: INEC NIGERIA",
    footerGeoStats: "ÌPÍNLẸ̀ + FCT: 37 · ÌJỌBA ÌBÍLẸ̀: 774 · ÀGBÈGBÈ: 8,809 · ÌBÙDÓ: 176,846",
    footerPrivacyPolicy: "ÒFIN ÀṢÍRÍ",
    footerTermsOfService: "ÀWỌN ÒFIN LÍLÒ",
    footerContact: "ÌBÁNISỌ̀RỌ̀ ÀTI ÌRÀNWỌ́",
    statusNoSubmissions: "KÒ TÍÌ SÍ ÌRÒYÌN",
    statusSubmissionReceived: "A TI GBÀ ÌRÒYÌN",
    statusUnderVerification: "LÁBẸ́ ÀYẸ̀WÒ",
    statusCorroboratedEvidence: "Ẹ̀RÍ TÍ A FIDÍ MÚLẸ̀",
    statusConflictingSubmissions: "ÌYÀTỌ̀ / LÁBẸ́ ÀYẸ̀WÒ",
    statusFlagGreen: "ÌWÉ ÀKỌSÍLẸ̀ INEC",
    inecBannerTitle: "ÌFIHÀN ORÍSUN DÁTÀ · INEC NIGERIA",
    inecBannerBody:
      "Gbogbo {datasetLabel} lórí VoteTrace Nigeria wá láti inú ìwé ìtẹ̀jáde Àjọ Ìdìbò Orílẹ̀-èdè Nàìjíríà (INEC Nigeria). VoteTrace Nigeria jẹ́ pẹpẹ òmìnira fún òtítọ́ ìdìbò, kò sí ní ìsopọ̀ pẹ̀lú INEC.",
    inecBannerButton: "INECNIGERIA.ORG",
    oauthContinueGoogle: "TẸ̀SÍWÁJÚ PẸ̀LÚ GOOGLE",
    oauthConnectingGoogle: "Ń SOPỌ̀ MỌ́ GOOGLE...",
    copyShareLink: "DA ÌJÀPỌ̀ ÌWÉ Ẹ̀RÍ",
    copyShareLinkDone: "A TI DA ÌJÀPỌ̀",
    copyRefNo: "DA NỌ́ŃBÀ Ẹ̀RÍ",
    copyRefNoDone: "A TI DA NỌ́ŃBÀ",
    copySha256: "DA SHA-256",
    copySha256Done: "A TI DA SHA-256",
    commonClearFilters: "NU ÀWỌN ÀṢÀÀYÀN",
    commonLoading: "Ń GBE WỌLÉ...",
    commonBack: "PADÀ SẸ́YÌN",
    commonUpdating: "Ń SỌ DỌ̀TUN...",
  },
  ig: {
    skipToContent: "Wụga na isi ihe dị n'ihu",
    navDashboard: "NGOSỊ ỌHA",
    navDiscrepancies: "NDỊCHE NSONAAZỤ",
    navAssistant: "ONYE ENYEMAKA",
    navMap: "MÁÀPỤ̀",
    navPollingUnits: "EBE NTỤLI AKA",
    navParties: "ÒTÙ NDỌRỌNDỌRỌ",
    navCandidates: "NDỊ NA-AZỌ ỌKWA 2027",
    navIntegrity: "EZIOKWU AKA",
    navReview: "NLEBA ANYA",
    navExplore: "CHỌPỤTA",
    navOps: "NCHỊKỌTA",
    navAssistantDesc: "Ajụjụ na azịza nwere ihe àkàebe ndekọ",
    navIntegrityDesc: "Akara Merkle na nyocha ngwugwu ihe àkàebe",
    navPollingUnitsDesc: "Ebe ntụli aka INEC 176,846 na koodu ha",
    navPartiesDesc: "Òtù ndọrọndọrọ ọchịchị Naịjirịa e debanyere aha",
    navCandidatesDesc: "Ndepụta ndị na-azọ ọkwa 2027 e bipụtara",
    navReviewDesc: "Nnyocha akwụkwọ nsonaazụ n'amaghị ọnụ ọgụgụ",
    navOpsDesc: "Nlekọta usoro ụbọchị ntụli aka",
    navPartners: "NDỊ NLEKỌTA NA NDỊ MMẸKỌ",
    navPartnersDesc: "Ndị nlekọta mba ụwa, CSOs na òtù ndọrọ ndọrọ ọchịchị",
    navAdmin: "ỌGBO NCHỊKWA ADMIN",
    navAdminDesc: "Nchịkwa ndị nnyocha, nkwado òtù na igodo API",
    ctaSubmitResult: "ZIGA NSONAAZỤ",
    ctaSignIn: "BANYE",
    ctaSignUp: "DEBANYE AHA",
    menuCivicTools: "NGWA NNYOCHA ỌHA",
    menuInecRegisters: "NDEKỌ INEC NKE GỌỌMENTỊ",
    menuStaffPortals: "EBE NDỊ ỌRỤ",
    menuLiveTools: "NGWA NTỤLI AKA UGBU A",
    menuLanguage: "ASỤSỤ",
    neutralityBanner:
      "VoteTrace Nigeria na-echekwa ihe àkàebe Form EC8A ndị obodo iche site na nsonaazụ INEC ma ọ dịghị mgbe ọ na-ekwuputa onye meriri.",
    footerSummary:
      "Usoro nchekwa ihe àkàebe ntụli aka nke ndị obodo n'onwe ha, nchekwa akara nzuzo, na ntụle nchịkọta INEC maka Ntụli Aka Naịjirịa 2027.",
    footerMandate:
      "IWU ENWEGHỊ MMASỊ: VOTETRACE ANAGHỊ EKWUPỤTA ONYE MERIRI NTỤLI AKA. A NA-ECHEKWA NDEKỌ Ọ BỤLA MAKA NNYOCHA ỌHA.",
    footerCreditPrefix:
      "Ebe data ntụli aka sitere: Ebe ntụli aka niile, òtù ndọrọndọrọ, na ndekọ ndị na-azọ ọkwa 2023/2027 sitere na ",
    footerCreditOrg: "Ụlọ Ọrụ Ntụli Aka Nke Mba (INEC Nigeria)",
    footerCreditSuffix:
      ". VoteTrace Nigeria bụ usoro ndị obodo n'onwe ha, ọ bụghị akụkụ INEC.",
    footerPlatformHeading: "USORO",
    footerAccountHeading: "AKAỤNTỤ NA ỌCHỊCHỊ",
    footerSourceAuthority: "ISIMBIDO DATA: INEC NIGERIA",
    footerGeoStats: "STEETI + FCT: 37 · ỌKPỤRỤ ỌCHỊCHỊ: 774 · OGBE: 8,809 · EBE NTỤLI AKA: 176,846",
    footerPrivacyPolicy: "IWU NZUZO",
    footerTermsOfService: "USORO ỌRỤ",
    footerContact: "KPỌTỤRỤ ANYỊ NA ENYEMAKA",
    statusNoSubmissions: "ENWEGHỊ AKỤKỌ KA",
    statusSubmissionReceived: "ANATALA AKỤKỌ",
    statusUnderVerification: "NA-AGA N'IHU NNYOCHA",
    statusCorroboratedEvidence: "IHE ÀKÀEBE E KWENYERE",
    statusConflictingSubmissions: "NDỊCHE / NA-ELEBA ANYA",
    statusFlagGreen: "NDEKỌ GỌỌMENTỊ",
    inecBannerTitle: "NKỌWA EBE DATA SITERE · INEC NIGERIA",
    inecBannerBody:
      "Data {datasetLabel} niile dị na VoteTrace Nigeria sitere na mbipụta ọha nke Ụlọ Ọrụ Ntụli Aka Nke Mba (INEC Nigeria). VoteTrace Nigeria bụ usoro nkwado eziokwu ndị obodo n'onwe ha ma ọ nweghị njikọ ya na INEC.",
    inecBannerButton: "INECNIGERIA.ORG",
    oauthContinueGoogle: "JIRI GOOGLE GAWABA",
    oauthConnectingGoogle: "NA-EJIKỌTA NA GOOGLE...",
    copyShareLink: "DETỤỌ NJIKỌ IHE ÀKÀEBE",
    copyShareLinkDone: "EDETỤỌLA NJIKỌ",
    copyRefNo: "DETỤỌ NỌMBA IHE ÀKÀEBE",
    copyRefNoDone: "EDETỤỌLA NỌMBA",
    copySha256: "DETỤỌ SHA-256",
    copySha256Done: "EDETỤỌLA SHA-256",
    commonClearFilters: "HICHAPỤ NHỌRỌ",
    commonLoading: "NA-EBUBATA...",
    commonBack: "LAGHACHI AZỤ",
    commonUpdating: "NA-EMELITE...",
  },
  pcm: {
    skipToContent: "Jump go main page",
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
    navAssistantDesc: "Fact-checked answers with live database proof",
    navIntegrityDesc: "Merkle checkpoints & offline evidence checker",
    navPollingUnitsDesc: "176,846 INEC polling units & codes",
    navPartiesDesc: "Registered Nigeria political parties",
    navCandidatesDesc: "Published 2027 candidate lists",
    navReviewDesc: "Independent blind verification queue",
    navOpsDesc: "Election-Day system health & command center",
    navPartners: "OBSERVERS & PARTNERS",
    navPartnersDesc: "International observers, CSOs & political party rooms",
    navAdmin: "ADMIN CONTROL ROOM",
    navAdminDesc: "Reviewer approval, partner access & API keys",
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
    footerCreditPrefix:
      "Official election data credit: All polling-unit lists, political parties, and 2023/2027 candidate records come directly from ",
    footerCreditOrg: "Independent National Electoral Commission (INEC Nigeria)",
    footerCreditSuffix:
      ". VoteTrace Nigeria na independent citizen platform, e no dey under INEC.",
    footerPlatformHeading: "PLATFORM",
    footerAccountHeading: "ACCOUNT & RULES",
    footerSourceAuthority: "SOURCE AUTHORITY: INEC NIGERIA",
    footerGeoStats: "STATES + FCT: 37 · LGAS: 774 · WARDS: 8,809 · PUS: 176,846",
    footerPrivacyPolicy: "PRIVACY POLICY",
    footerTermsOfService: "TERMS OF SERVICE",
    footerContact: "CONTACT & HELP",
    statusNoSubmissions: "NO REPORT YET",
    statusSubmissionReceived: "REPORT RECEIVED",
    statusUnderVerification: "CHECKING ONGOING",
    statusCorroboratedEvidence: "EVIDENCE CONFIRMED",
    statusConflictingSubmissions: "DIFFERENCE / IN REVIEW",
    statusFlagGreen: "OFFICIAL REGISTER",
    inecBannerTitle: "OFFICIAL DATA CREDIT · INEC NIGERIA",
    inecBannerBody:
      "All {datasetLabel} wey dey VoteTrace Nigeria come from official public records of Independent National Electoral Commission (INEC Nigeria). VoteTrace Nigeria na independent public transparency platform and e no dey under INEC.",
    inecBannerButton: "INECNIGERIA.ORG",
    oauthContinueGoogle: "CONTINUE WITH GOOGLE",
    oauthConnectingGoogle: "DEY CONNECT TO GOOGLE...",
    copyShareLink: "COPY RECEIPT LINK",
    copyShareLinkDone: "RECEIPT LINK COPIED",
    copyRefNo: "COPY REFERENCE NO",
    copyRefNoDone: "REF COPIED",
    copySha256: "COPY SHA-256",
    copySha256Done: "SHA-256 COPIED",
    commonClearFilters: "CLEAR FILTERS",
    commonLoading: "DEY LOAD...",
    commonBack: "GO BACK",
    commonUpdating: "DEY UPDATE...",
  },
};
