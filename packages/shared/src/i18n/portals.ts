import type { SupportedLocale } from "./types.ts";

export interface PortalStrings {
  reviewEyebrow: string;
  reviewTitle: string;
  reviewDesc: string;
  reviewTabTranscribe: string;
  reviewTabAdjudicate: string;
  reviewClaimNextBtn: string;
  reviewNoTaskTitle: string;
  opsEyebrow: string;
  opsTitle: string;
  opsDesc: string;
  opsRunSweeperBtn: string;
  opsAlertsHeading: string;
  adminEyebrow: string;
  adminTitle: string;
  adminDesc: string;
  partnersEyebrow: string;
  partnersTitle: string;
  partnersDesc: string;
  contactEyebrow: string;
  contactTitle: string;
  contactDesc: string;
  privacyEyebrow: string;
  privacyTitle: string;
  privacySummaryTitle: string;
  privacySummaryBody: string;
  termsEyebrow: string;
  termsTitle: string;
  termsSummaryTitle: string;
  termsSummaryBody: string;
  legalEnglishNotice: string;
}

export const PORTAL_STRINGS: Record<SupportedLocale, PortalStrings> = {
  en: {
    reviewEyebrow: "RBAC VERIFICATION WORKSPACE",
    reviewTitle: "INDEPENDENT REVIEW PORTAL",
    reviewDesc:
      "Verify Form EC8A photographs via strictly blind double-entry transcription or adjudicate multi-cluster polling-unit conflicts.",
    reviewTabTranscribe: "BLIND TRANSCRIBE",
    reviewTabAdjudicate: "ADJUDICATE CONFLICTS",
    reviewClaimNextBtn: "CLAIM NEXT",
    reviewNoTaskTitle: "NO ACTIVE TASK CLAIMED",
    opsEyebrow: "ELECTION-DAY OPERATIONS",
    opsTitle: "OPERATIONAL COMMAND CENTRE",
    opsDesc:
      "Monitor system uptime, upload queues, image derivative health, legal holds, and hourly Merkle checkpoint anchoring.",
    opsRunSweeperBtn: "RUN RECOVERY SWEEPER NOW",
    opsAlertsHeading: "ACTIVE OPERATIONAL ALERTS",
    adminEyebrow: "SUPER-ADMIN GOVERNANCE",
    adminTitle: "GOVERNANCE CONTROL ROOM",
    adminDesc:
      "Monitor live Election-Day submissions, accredit independent reviewers with non-partisan conflict guards, onboard observer missions and political parties, and audit scoped read-only API keys.",
    partnersEyebrow: "INSTITUTIONAL EQUAL-ACCESS PORTAL",
    partnersTitle: "OBSERVERS, CSO & PARTY SITUATION ROOM",
    partnersDesc:
      "Equal-access zero-PII election data feeds, team delegation workspaces, and SHA-256 cryptographically verifiable briefings for international observer missions, domestic CSOs, media, and political parties.",
    contactEyebrow: "GOVERNANCE SUPPORT DESK",
    contactTitle: "CONTACT VOTETRACE NIGERIA",
    contactDesc:
      "Reach our team for citizen support, international observer accreditation, NDPA 2023 privacy requests, media inquiries, or legal-hold notices.",
    privacyEyebrow: "NDPA 2023 · PRIVACY & DATA PROTECTION",
    privacyTitle: "PRIVACY POLICY",
    privacySummaryTitle: "PLAIN-LANGUAGE CITIZEN PRIVACY SUMMARY",
    privacySummaryBody:
      "Your name, email, phone number, and optional GPS coordinates are strictly protected and never published on public polling-unit pages, receipts, APIs, or downloaded bundles. GPS data is automatically deleted 90 days after the election unless under court legal hold.",
    termsEyebrow: "CIVIC GOVERNANCE · TERMS OF USE",
    termsTitle: "TERMS OF SERVICE",
    termsSummaryTitle: "PLAIN-LANGUAGE TERMS SUMMARY",
    termsSummaryBody:
      "Submit only real polling-unit figures and authentic Form EC8A photographs. VoteTrace Nigeria preserves citizen evidence neutrally for public and legal scrutiny and never declares or projects election winners.",
    legalEnglishNotice:
      "Authoritative legal wording under Nigerian NDPA 2023 and Evidence Act s.84 follows below in English:",
  },
  ha: {
    reviewEyebrow: "SHAFIN TANTANCEWA MAI ZAMAN KANSA",
    reviewTitle: "SHAFIN MASU TANTANCEWA",
    reviewDesc:
      "Tantance hotunan Form EC8A ba tare da ganin alƙaluman mai aikawa ba ko warware saɓanin rahotanni.",
    reviewTabTranscribe: "RUBUTAWA BA TARE DA SANI BA",
    reviewTabAdjudicate: "WARWARE SAƁANI",
    reviewClaimNextBtn: "ƊAUKI AIKI NA GABA",
    reviewNoTaskTitle: "BABU AIKI A HANNU YANZU",
    opsEyebrow: "GUDANARWAR RANAR ZAƁE",
    opsTitle: "CIBIYAR KULA DA TSARI",
    opsDesc:
      "Kula da lafiyar tsarin, layin tura bayanai, sarrafa hotuna, riƙon shari'a, da alamomin Merkle na kowace sa'a.",
    opsRunSweeperBtn: "GUDANAR DA TACEWAR GYARA",
    opsAlertsHeading: "SANARWAR KULAWA MASU AIKI",
    adminEyebrow: "GUDANARWAR BABBAN ADMIN",
    adminTitle: "ƊAKIN GUDANARWA DA SAHIHANCI",
    adminDesc:
      "Kula da rahotannin ranar zaɓe kai-tsaye, amince da masu tantancewa masu zaman kansu, tare da kula da ƙungiyoyin sa ido da maɓallan API.",
    partnersEyebrow: "SHAFIN ƘUNGIYOYIN SA IDO DA JAM'IYYU",
    partnersTitle: "ƊAKIN BAYANAN MASU SA IDO DA JAM'IYYU",
    partnersDesc:
      "Daidaitaccen damar samun bayanan zaɓe marasa sirrin mutum, daftarin rahoto mai hatimin SHA-256, da maɓallan API ga ƙungiyoyin duniya, CSOs, da jam'iyyun siyasa.",
    contactEyebrow: "TEBURIN TAIMAKO DA GUDANARWA",
    contactTitle: "TUNTUƁI VOTETRACE NIGERIA",
    contactDesc:
      "Tuntuɓi tawagarmu don taimakon ɗan ƙasa, sahihancin masu sa ido, buƙatun sirrin NDPA 2023, ko sanarwar riƙon shari'a.",
    privacyEyebrow: "DOKAR NDPA 2023 · KARE SIRRI",
    privacyTitle: "TSARIN KARE SIRRI",
    privacySummaryTitle: "TAƘAITACCEN BAYANIN KARE SIRRIN ƊAN ƘASA",
    privacySummaryBody:
      "Ba a taɓa nuna sunanka, imel, lambar waya, ko bayanan GPS a shafukan jama'a ko rasit ba. Ana goge bayanan GPS bayan kwanaki 90 da zaɓe sai dai idan akwai umarnin kotu.",
    termsEyebrow: "SHARUƊƊAN AMFANI DA DANDALI",
    termsTitle: "SHARUƊƊAN AMFANI",
    termsSummaryTitle: "TAƘAITACCEN BAYANIN SHARUƊƊA",
    termsSummaryBody:
      "Ka aika ainihin alƙaluman rumfar zaɓe da hoton Form EC8A na gaskiya kaɗai. VoteTrace tana adana shaida cikin adalci kuma ba ta taɓa bayyana wanda ya lashe zaɓe ba.",
    legalEnglishNotice:
      "Cikakken rubutun doka bisa Dokar NDPA 2023 da Evidence Act s.84 yana ƙasa da Turanci:",
  },
  yo: {
    reviewEyebrow: "ÀÀYÈ ÀYẸ̀WÒ ÒMÌNIRA",
    reviewTitle: "OJÚ-ÌWÉ ÀWỌN OLÙYẸ̀WÒ",
    reviewDesc:
      "Yẹ àwòrán Form EC8A wò láìrí nọ́ńbà tẹ́lẹ̀ tàbí yanjú àìbáramu láàárín àwọn ìròyìn ìbùdó ìdìbò.",
    reviewTabTranscribe: "ÀYẸ̀WÒ LÁÌRÍ NỌ́ŃBÀ",
    reviewTabAdjudicate: "YANJÚ ÌYÀTỌ̀",
    reviewClaimNextBtn: "GBÀ IṢẸ́ TÓ KÀN",
    reviewNoTaskTitle: "KÒ SÍ IṢẸ́ LỌ́WỌ́ RẸ LỌ́WỌ́LỌ́WỌ́",
    opsEyebrow: "ÌṢÀKÓSO ỌJỌ́ ÌDÌBÒ",
    opsTitle: "IBÙDÓ ÌṢÀKÓSO ÌLERA ÈTÒ",
    opsDesc:
      "Ṣọ́ ìlera ètò, ìtòlẹ́sẹẹsẹ ìfìránṣẹ́, àwòrán, ìdádúró òfin, àti àmì Merkle wákàtí-wákàtí.",
    opsRunSweeperBtn: "ṢE ÌMÚPADÀBỌ̀SÍPÒ BÁYÌÍ",
    opsAlertsHeading: "ÀWỌN ÌKÌLỌ̀ ÌṢÀKÓSO",
    adminEyebrow: "ÌṢÀKÓSO ÀGBÀ",
    adminTitle: "YÀRÁ ÌṢÀKÓSO ÀTI ÌFỌWỌ́SÍ",
    adminDesc:
      "Ṣọ́ àwọn ìròyìn ọjọ́ ìdìbò lọ́wọ́lọ́wọ́, fọwọ́ sí àwọn olùyẹ̀wò òmìnira láìsí àṣìṣe ẹgbẹ́ òṣèlú, kí o sì ṣàkóso àwọn àjọ olùṣọ́ àti bọ́tìnì API.",
    partnersEyebrow: "OJÚ-ÌWÉ ÀWỌN OLÙṢỌ́ ÀTI ẸGBẸ́ ÒṢÈLÚ",
    partnersTitle: "YÀRÁ ÌRÒYÌN OLÙṢỌ́ ÀTI ẸGBẸ́ ÒṢÈLÚ",
    partnersDesc:
      "Ìwọlé dọ́gba sí dátà ìdìbò láìsí àṣírí aráàlú, àwọn ìròyìn SHA-256 tí a lè fìdí múlẹ̀, àti bọ́tìnì API fún àwọn olùṣọ́ àgbáyé, CSOs, àti ẹgbẹ́ òṣèlú.",
    contactEyebrow: "TÁBÌLÌ ÌRÀNWỌ́ ÀTI ÌṢÀKÓSO",
    contactTitle: "KÀNSÍ VOTETRACE NIGERIA",
    contactDesc:
      "Kànsí ẹgbẹ́ wa fún ìrànwọ́ aráàlú, ìfọwọ́sí àwọn olùṣọ́ àgbáyé, ìbéèrè àṣírí NDPA 2023, tàbí ìfitónilétí òfin.",
    privacyEyebrow: "ÒFIN NDPA 2023 · ÀÀBÒ ÀṢÍRÍ",
    privacyTitle: "ÒFIN ÀṢÍRÍ",
    privacySummaryTitle: "ÀKÓPỌ̀ ÀÀBÒ ÀṢÍRÍ FÚN ARÁÀLÚ",
    privacySummaryBody:
      "Orúkọ rẹ, ìmeèlì, nọ́ńbà fóònù, àti ipò GPS rẹ kò ní hàn lójú ìwé gbogbo ènìyàn tàbí ìwé ẹ̀rí rárá. A ó pa GPS rẹ́ lẹ́yìn ọjọ́ 90 àyàfi tí ìdádúró òfin bá wà.",
    termsEyebrow: "ÀWỌN ÒFIN LÍLÒ",
    termsTitle: "ÀWỌN ÒFIN LÍLÒ",
    termsSummaryTitle: "ÀKÓPỌ̀ ÒFIN LÍLÒ",
    termsSummaryBody:
      "Fi òtítọ́ nọ́ńbà ìbùdó ìdìbò àti àwòrán Form EC8A gidi nìkan ránṣẹ́. VoteTrace ń tọ́jú ẹ̀rí láìṣoju, kò sì kéde olùborí ìdìbò rárá.",
    legalEnglishNotice:
      "Àwọn ọ̀rọ̀ òfin kíkún lábẹ́ òfin NDPA 2023 àti Evidence Act s.84 wà ní ìsàlẹ̀ ní èdè Gẹ̀ẹ́sì:",
  },
  ig: {
    reviewEyebrow: "ỌGBO NNYOCHA NKE ONWE",
    reviewTitle: "ỌGBO NDỊ NNYOCHA",
    reviewDesc:
      "Nyochaa foto Form EC8A n'amaghị ọnụ ọgụgụ mbụ ma ọ bụ dozie esemokwu n'etiti akụkọ dị iche iche.",
    reviewTabTranscribe: "NDEGHARỊ N'AMAGHỊ",
    reviewTabAdjudicate: "DOZIE NDỊCHE",
    reviewClaimNextBtn: "WERE ỌRỤ ỌZỌ",
    reviewNoTaskTitle: "ENWEGHỊ ỌRỤ NA-AGA N'IHU",
    opsEyebrow: "NCHỊKỌTA ỤBỌCHỊ NTỤLI AKA",
    opsTitle: "ETITI NLEKỌTA USORO",
    opsDesc:
      "Nyochaa ahụike usoro, ahịrị nnyefe, foto, njide iwu, na akara Merkle nke elekere ọ bụla.",
    opsRunSweeperBtn: "GBAỌSỌ NGWA NCHEKWA UGBU A",
    opsAlertsHeading: "ỌKWA NCHỊKỌTA DỊ NDỤ",
    adminEyebrow: "NCHỊKWA ADMIN UKWU",
    adminTitle: "ỌGBO NCHỊKWA NA NKWADO",
    adminDesc:
      "Nyochaa nsonaazụ ụbọchị ntụli aka ozugbo, kwado ndị nnyocha nke onwe, hazie òtù ndị nlekọta na igodo API n'usoro doro anya.",
    partnersEyebrow: "ỌGBO NDỊ NLEKỌTA NA ÒTÙ NDỌRỌ NDỌRỌ ỌCHỊCHỊ",
    partnersTitle: "ỤLỌ AKỤKỌ NDỊ NLEKỌTA NA ÒTÙ",
    partnersDesc:
      "Ohere nhata maka data ntụli aka na-enweghị nzuzo onye ọ bụla, akụkọ SHA-256 a pụrụ ịnwale, na igodo API maka ndị nlekọta mba ụwa, CSOs, na òtù ndọrọ ndọrọ ọchịchị.",
    contactEyebrow: "ỌFỊS ENYEMAKA NA NCHỊKWA",
    contactTitle: "KPỌTỤRỤ VOTETRACE NIGERIA",
    contactDesc:
      "Kpọtụrụ ndị otu anyị maka enyemaka ụmụ amaala, nkwado ndị nlekọta mba ụwa, arịrịọ nzuzo NDPA 2023, ma ọ bụ ọkwa iwu.",
    privacyEyebrow: "IWU NDPA 2023 · NCHEBE NZUZO",
    privacyTitle: "IWU NZUZO",
    privacySummaryTitle: "NCHỊKỌTA NCHEBE NZUZO ONYE OBODO",
    privacySummaryBody:
      "Aha gị, email, nọmba ekwentị, na ebe GPS gị anaghị apụta na ibe ọha ma ọ bụ akwụkwọ nnata. A ga-ehichapụ GPS mgbe ụbọchị 90 gasịrị ma ọ bụrụ na enweghị njide iwu.",
    termsEyebrow: "USORO ỌRỤ",
    termsTitle: "USORO ỌRỤ",
    termsSummaryTitle: "NCHỊKỌTA USORO ỌRỤ",
    termsSummaryBody:
      "Ziga naanị ezi ọnụ ọgụgụ ebe ntụli aka na foto Form EC8A ziri ezi. VoteTrace na-echekwa ihe àkàebe n'enweghị mmasị ma ọ naghị ekwupụta onye meriri.",
    legalEnglishNotice:
      "Ederede iwu zuru oke n'okpuru NDPA 2023 na Evidence Act s.84 dị n'okpuru n'asụsụ Bekee:",
  },
  pcm: {
    reviewEyebrow: "INDEPENDENT REVIEW WORKSPACE",
    reviewTitle: "INDEPENDENT REVIEW PORTAL",
    reviewDesc:
      "Check Form EC8A photos blind without seeing citizen figures or settle different report groups.",
    reviewTabTranscribe: "BLIND TRANSCRIBE",
    reviewTabAdjudicate: "SETTLE DIFFERENCE",
    reviewClaimNextBtn: "CLAIM NEXT",
    reviewNoTaskTitle: "NO ACTIVE TASK CLAIMED",
    opsEyebrow: "ELECTION-DAY OPERATIONS",
    opsTitle: "OPERATIONAL COMMAND CENTRE",
    opsDesc:
      "Monitor uptime, upload queues, image health, legal holds, and hourly Merkle checkpoint anchoring.",
    opsRunSweeperBtn: "RUN RECOVERY SWEEPER NOW",
    opsAlertsHeading: "ACTIVE OPERATIONAL ALERTS",
    adminEyebrow: "SUPER-ADMIN GOVERNANCE",
    adminTitle: "GOVERNANCE CONTROL ROOM",
    adminDesc:
      "Watch live Election-Day reports, approve non-partisan independent reviewers, accredit observer groups and political parties, and manage read-only API keys.",
    partnersEyebrow: "EQUAL-ACCESS OBSERVER & PARTY PORTAL",
    partnersTitle: "OBSERVERS, CSO & PARTY SITUATION ROOM",
    partnersDesc:
      "Equal zero-PII election data feeds, team spaces, and SHA-256 verifiable briefings for international observers, domestic CSOs, media, and political parties.",
    contactEyebrow: "GOVERNANCE SUPPORT DESK",
    contactTitle: "CONTACT VOTETRACE NIGERIA",
    contactDesc:
      "Message our team for citizen help, international observer accreditation, NDPA 2023 privacy requests, press inquiries, or legal-hold notices.",
    privacyEyebrow: "NDPA 2023 · PRIVACY PROTECTION",
    privacyTitle: "PRIVACY POLICY",
    privacySummaryTitle: "SIMPLE CITIZEN PRIVACY SUMMARY",
    privacySummaryBody:
      "Your name, email, phone number, and optional GPS dey private well-well and e no go ever show for public polling-unit pages, receipts, APIs, or downloaded files. GPS go clear after 90 days unless court hold dey.",
    termsEyebrow: "CIVIC RULES · TERMS OF SERVICE",
    termsTitle: "TERMS OF SERVICE",
    termsSummaryTitle: "SIMPLE TERMS SUMMARY",
    termsSummaryBody:
      "Send only true polling-unit numbers and genuine Form EC8A photos. VoteTrace Nigeria dey keep citizen evidence neutrally for public check and we no dey ever declare election winner.",
    legalEnglishNotice:
      "Full official legal text under Nigeria NDPA 2023 and Evidence Act s.84 follow below for English:",
  },
};
