import type { SupportedLocale } from "./types.ts";

export interface DashboardStrings {
  dashboardEyebrow: string;
  dashboardTitle: string;
  dashboardDesc: string;
  dashboardBtnAssistant: string;
  dashboardBtnDiscrepancies: string;
  dashboardFilterLabel: string;
  dashboardAllElections: string;
  dashboardOpenMap: string;
  dashboardKpiPus: string;
  dashboardKpiPusSub: string;
  dashboardKpiCoverage: string;
  dashboardKpiCoverageSub: string;
  dashboardKpiCorroborated: string;
  dashboardKpiCorroboratedSub: string;
  dashboardKpiPending: string;
  dashboardKpiPendingSub: string;
  dashboardKpiConflict: string;
  dashboardKpiConflictSub: string;
  dashboardDrillHierarchy: string;
  dashboardDrillReset: string;
  dashboardDrillSelectPrompt: string;
  dashboardDrillLgasTitle: string;
  dashboardDrillWardsTitle: string;
  dashboardDrillPusTitle: string;
  dashboardDrillReportingTag: string;
  dashboardStateTableTitle: string;
  dashboardColState: string;
  dashboardColTotalPus: string;
  dashboardColReporting: string;
  dashboardColStatus: string;
  dashboardEvidenceStreamTitle: string;
  dashboardNoEvidence: string;
  dashboardSubmitFirst: string;
  dashboardOpenDossier: string;
  mapEyebrow: string;
  mapTitle: string;
  mapDesc: string;
  mapToggleBoth: string;
  mapToggleMarkers: string;
  mapLegendCorroborated: string;
  mapLegendVerification: string;
  mapLegendConflicting: string;
  mapLegendReceived: string;
  mapLegendEmpty: string;
  mapDrawerZoneLabel: string;
  mapDrawerTotalPus: string;
  mapDrawerReportingPus: string;
  mapDrawerCorroborated: string;
  mapDrawerConflicting: string;
  mapDrawerOpenState: string;
  mapDrawerNoState: string;
  chart1Title: string;
  chart1Desc: string;
  chart2Title: string;
  chart2Desc: string;
  chart2Corroborated: string;
  chart2UnderVerification: string;
  chart2Conflicting: string;
  chart2TotalSubmissions: string;
  chart3Title: string;
  chart3Desc: string;
  chart4Title: string;
  chart4Desc: string;
}

export const DASHBOARD_STRINGS: Record<SupportedLocale, DashboardStrings> = {
  en: {
    dashboardEyebrow: "NATIONAL TRANSPARENCY LEDGER",
    dashboardTitle: "2027 ELECTION COVERAGE DASHBOARD",
    dashboardDesc:
      "Inspect citizen-submitted Form EC8A coverage across Nigeria's 36 States + FCT, 774 LGAs, 8,809 Wards, and 176,846 Polling Units. Citizen-reported records stay strictly separate from official INEC publications.",
    dashboardBtnAssistant: "OPEN GROUNDED ANALYTICS & ASSISTANT",
    dashboardBtnDiscrepancies: "DISCREPANCY EXPLORER",
    dashboardFilterLabel: "FILTER BY LIVE 2027 ELECTION",
    dashboardAllElections: "All 2027 Elections Combined",
    dashboardOpenMap: "OPEN INTERACTIVE MAP",
    dashboardKpiPus: "NATIONAL POLLING UNITS",
    dashboardKpiPusSub: "36 STATES + FCT · 774 LGAS",
    dashboardKpiCoverage: "REPORTING COVERAGE",
    dashboardKpiCoverageSub: "{count} POLLING UNITS REPORTING",
    dashboardKpiCorroborated: "CORROBORATED PUS",
    dashboardKpiCorroboratedSub: "MULTI-WITNESS VERIFIED",
    dashboardKpiPending: "AWAITING VERIFICATION",
    dashboardKpiPendingSub: "BLIND REVIEW IN PROGRESS",
    dashboardKpiConflict: "CONFLICTING / REVIEW",
    dashboardKpiConflictSub: "ALL CLUSTERS PRESERVED",
    dashboardDrillHierarchy: "HIERARCHICAL DRILL-DOWN",
    dashboardDrillReset: "NATIONAL OVERVIEW",
    dashboardDrillSelectPrompt: "Click any state row below to drill down to LGAs, Wards, and individual Polling Units.",
    dashboardDrillLgasTitle: "LOCAL GOVERNMENT AREAS ({count})",
    dashboardDrillWardsTitle: "WARDS IN SELECTED LGA ({count})",
    dashboardDrillPusTitle: "POLLING UNITS IN WARD",
    dashboardDrillReportingTag: "REPORTING",
    dashboardStateTableTitle: "STATE-BY-STATE COVERAGE (36 STATES + FCT)",
    dashboardColState: "STATE",
    dashboardColTotalPus: "TOTAL PUS",
    dashboardColReporting: "REPORTING",
    dashboardColStatus: "STATUS",
    dashboardEvidenceStreamTitle: "LIVE CONFIRMED EVIDENCE STREAM",
    dashboardNoEvidence:
      "No confirmed public citizen submissions recorded for this filter yet.",
    dashboardSubmitFirst: "SUBMIT FORM EC8A REPORT",
    dashboardOpenDossier: "VIEW RECEIPT / DOSSIER",
    mapEyebrow: "INTERACTIVE GEOGRAPHIC VIEW",
    mapTitle: "NIGERIA POLLING-UNIT COVERAGE MAP",
    mapDesc:
      "Explore state-by-state citizen Form EC8A reporting density and click any state to inspect its verification breakdown.",
    mapToggleBoth: "Choropleth + Markers",
    mapToggleMarkers: "Markers Only",
    mapLegendCorroborated: "Corroborated",
    mapLegendVerification: "Under Verification",
    mapLegendConflicting: "Conflicting",
    mapLegendReceived: "Received",
    mapLegendEmpty: "No Reports Yet",
    mapDrawerZoneLabel: "GEOPOLITICAL ZONE",
    mapDrawerTotalPus: "TOTAL POLLING UNITS",
    mapDrawerReportingPus: "REPORTING PUS",
    mapDrawerCorroborated: "CORROBORATED",
    mapDrawerConflicting: "CONFLICTING",
    mapDrawerOpenState: "OPEN STATE DASHBOARD",
    mapDrawerNoState: "Select any state on the map to view verification metrics.",
    chart1Title: "GEOPOLITICAL ZONE INFRASTRUCTURE & COVERAGE (6 ZONES)",
    chart1Desc:
      "Official INEC polling-unit footprint across all 36 States + FCT compared against confirmed citizen reporting.",
    chart2Title: "VERIFICATION STATUS & REPORTING METHOD MIX",
    chart2Desc:
      "Live non-draft citizen submissions broken down by verification state and evidence capture method.",
    chart2Corroborated: "CORROBORATED PUs",
    chart2UnderVerification: "UNDER VERIFICATION",
    chart2Conflicting: "CONFLICTING PUs",
    chart2TotalSubmissions: "TOTAL SUBMISSIONS",
    chart3Title: "LIVE 2027 INEC CANDIDACIES BY CATEGORY ({count})",
    chart3Desc:
      "Verified live candidacies extracted from official 2027 INEC publications across {parties} registered political parties.",
    chart4Title: "TOP PARTICIPATING PARTIES & DISCREPANCY SUMMARY",
    chart4Desc:
      "Candidate nominations per political party and open reconciliation counts.",
  },
  ha: {
    dashboardEyebrow: "ALLON GASKIYA NA ƘASA",
    dashboardTitle: "ALLON RAHOTANNIN ZAƁEN 2027",
    dashboardDesc:
      "Duba yadda 'yan ƙasa ke tura takardun Form EC8A a Jihohi 36 + FCT, Ƙananan Hukumomi 774, Gundumomi 8,809, da Rumfunan Zaɓe 176,846. Ana ajiye rahoton jama'a daban da sakamakon INEC.",
    dashboardBtnAssistant: "BUƊE MATAIMAKIN BAYANAI",
    dashboardBtnDiscrepancies: "MAI DUBA BAMBANCE-BAMBANCE",
    dashboardFilterLabel: "TACE TA ZAƁEN 2027",
    dashboardAllElections: "Dukkan Zaɓukan 2027 Tare",
    dashboardOpenMap: "BUƊE TASWIRA",
    dashboardKpiPus: "RUMFUNAN ZAƁE A ƘASA",
    dashboardKpiPusSub: "JIHOHI 36 + FCT · ƘANANAN HUKUMOMI 774",
    dashboardKpiCoverage: "YAWAN RAHOTANNI",
    dashboardKpiCoverageSub: "RUMFUNA {count} SUN AIKO RAHOTO",
    dashboardKpiCorroborated: "RUMFUNA MASU TABBACI",
    dashboardKpiCorroboratedSub: "SHAIDU DA YAWA SUN TABBATAR",
    dashboardKpiPending: "JIRAN TANTANCEWA",
    dashboardKpiPendingSub: "ANA KAN TANTANCEWA",
    dashboardKpiConflict: "MASU SAƁANI / BINCIKE",
    dashboardKpiConflictSub: "AN ADANA DUKKAN RA'AYOYI",
    dashboardDrillHierarchy: "BINCIKEN MATAKI-MATAKI",
    dashboardDrillReset: "JIMILLAR ƘASA",
    dashboardDrillSelectPrompt: "Danna kowace jiha a ƙasa don duba Ƙananan Hukumomi, Gundumomi, da Rumfunan Zaɓe.",
    dashboardDrillLgasTitle: "ƘANANAN HUKUMOMI ({count})",
    dashboardDrillWardsTitle: "GUNDUMOMI A ƘARAMAR HUKUMAR ({count})",
    dashboardDrillPusTitle: "RUMFUNAN ZAƁE A GUNDUMAR",
    dashboardDrillReportingTag: "SUN AIKO",
    dashboardStateTableTitle: "RAHOTANNIN KOWACE JIHA (JIHOHI 36 + FCT)",
    dashboardColState: "JIHA",
    dashboardColTotalPus: "JIMILLAR RUMFUNA",
    dashboardColReporting: "MASU RAHOTO",
    dashboardColStatus: "MATSAYI",
    dashboardEvidenceStreamTitle: "SHAIDU MASU TABBACI KAI TSAYE",
    dashboardNoEvidence:
      "Babu sahihan rahotannin jama'a da aka rubuta don wannan zaɓin tukuna.",
    dashboardSubmitFirst: "AIKA RAHOTON FORM EC8A",
    dashboardOpenDossier: "DUBA RASIT / SHAIDA",
    mapEyebrow: "TASWIRAR ƘASA KAI TSAYE",
    mapTitle: "TASWIRAR RUMFUNAN ZAƁEN NAJERIYA",
    mapDesc:
      "Duba yawan rahotannin Form EC8A a kowace jiha sannan ka danna kowace jiha don ganin cikakken bayani.",
    mapToggleBoth: "Taswira + Alamomi",
    mapToggleMarkers: "Alamomi Kaɗai",
    mapLegendCorroborated: "An Tabbatar",
    mapLegendVerification: "Ana Tantancewa",
    mapLegendConflicting: "Akwai Saɓani",
    mapLegendReceived: "An Karɓa",
    mapLegendEmpty: "Babu Rahoto Tukuna",
    mapDrawerZoneLabel: "YANKIN SIYASA",
    mapDrawerTotalPus: "JIMILLAR RUMFUNA",
    mapDrawerReportingPus: "RUMFUNA MASU RAHOTO",
    mapDrawerCorroborated: "AN TABBATAR",
    mapDrawerConflicting: "AKWAI SAƁANI",
    mapDrawerOpenState: "BUƊE ALLON JIHA",
    mapDrawerNoState: "Zaɓi kowace jiha a taswira don ganin bayanan tantancewa.",
    chart1Title: "TASIRIN YANKUNA 6 DA YAWAN RAHOTANNI",
    chart1Desc:
      "Kwatanta jimillar rumfunan zaɓen INEC a Jihohi 36 + FCT da rahotannin da jama'a suka tabbatar.",
    chart2Title: "MATSAYIN TANTANCEWA DA HANYOYIN AIKAWA",
    chart2Desc:
      "Rahotannin jama'a da aka rarraba ta matsayin tantancewa da hanyar ɗaukar shaida.",
    chart2Corroborated: "RUMFUNA MASU TABBACI",
    chart2UnderVerification: "ANA TANTANCEWA",
    chart2Conflicting: "MASU SAƁANI",
    chart2TotalSubmissions: "JIMILLAR RAHOTANNI",
    chart3Title: "'YAN TAKARAR INEC NA 2027 ({count})",
    chart3Desc:
      "'Yan takara da aka tabbatar daga wallafar INEC ta 2027 a cikin jam'iyyu {parties} masu rajista.",
    chart4Title: "JAM'IYYUN DA SUKA FI SHIGA DA BAMBANCE-BAMBANCE",
    chart4Desc:
      "Yawan 'yan takara na kowace jam'iyya da matsayin binciken bambance-bambance.",
  },
  yo: {
    dashboardEyebrow: "PÁTÁKÓ ÒTÍTỌ́ ORÍLẸ̀-ÈDÈ",
    dashboardTitle: "PÁTÁKÓ ÌRÒYÌN ÌDÌBÒ 2027",
    dashboardDesc:
      "Yẹ àwọn ìfìránṣẹ́ Form EC8A àwọn aráàlú wò káàkiri Ìpínlẹ̀ 36 + FCT, Ìjọba Ìbílẹ̀ 774, Àgbègbè 8,809, àti Ìbùdó Ìdìbò 176,846. A tọ́jú àkọsílẹ̀ aráàlú lọ́tọ̀ sí ti INEC.",
    dashboardBtnAssistant: "ṢÍ OLÙRÀNLỌ́WỌ́ DÁTÀ",
    dashboardBtnDiscrepancies: "OLÙṢÀWÁRÍ ÌYÀTỌ̀",
    dashboardFilterLabel: "ṢE ÀYẸ̀WÒ NÍPASẸ̀ ÌDÌBÒ 2027",
    dashboardAllElections: "Gbogbo Ìdìbò 2027 Papọ̀",
    dashboardOpenMap: "ṢÍ MÁÀPÙ",
    dashboardKpiPus: "ÌBÙDÓ ÌDÌBÒ ORÍLẸ̀-ÈDÈ",
    dashboardKpiPusSub: "ÌPÍNLẸ̀ 36 + FCT · ÌJỌBA ÌBÍLẸ̀ 774",
    dashboardKpiCoverage: "ÌPÍN ÌRÒYÌN",
    dashboardKpiCoverageSub: "ÌBÙDÓ {count} Ń RÒYÌN",
    dashboardKpiCorroborated: "ÌBÙDÓ TÍ A FIDÍ MÚLẸ̀",
    dashboardKpiCorroboratedSub: "ẸLẸ́RÌÍ PÚPỌ̀ FIDÍ MÚLẸ̀",
    dashboardKpiPending: "Ń DÚRÓ DE ÀYẸ̀WÒ",
    dashboardKpiPendingSub: "ÀYẸ̀WÒ Ń LỌ LỌ́WỌ́",
    dashboardKpiConflict: "ÌYÀTỌ̀ / ÀYẸ̀WÒ",
    dashboardKpiConflictSub: "GBOGBO ÌRÒYÌN WÀ NÍ ÌPAMỌ́",
    dashboardDrillHierarchy: "ÀṢÀÀYÀN NÍPÈLÈ-NÍPÈLÈ",
    dashboardDrillReset: "ÀKÓKỌ́ ORÍLẸ̀-ÈDÈ",
    dashboardDrillSelectPrompt: "Tẹ ìpínlẹ̀ èyíkéyìí ní ìsàlẹ̀ láti wo Ìjọba Ìbílẹ̀, Àgbègbè, àti Ìbùdó Ìdìbò.",
    dashboardDrillLgasTitle: "ÀWỌN ÌJỌBA ÌBÍLẸ̀ ({count})",
    dashboardDrillWardsTitle: "ÀWỌN ÀGBÈGBÈ NÍNÚ ÌJỌBA ÌBÍLẸ̀ ({count})",
    dashboardDrillPusTitle: "ÀWỌN ÌBÙDÓ ÌDÌBÒ NÍNÚ ÀGBÈGBÈ",
    dashboardDrillReportingTag: "Ń RÒYÌN",
    dashboardStateTableTitle: "ÌRÒYÌN ÌPÍNLẸ̀ KỌ̀Ọ̀KAN (ÌPÍNLẸ̀ 36 + FCT)",
    dashboardColState: "ÌPÍNLẸ̀",
    dashboardColTotalPus: "ÀPAPỌ̀ ÌBÙDÓ",
    dashboardColReporting: "ÌRÒYÌN",
    dashboardColStatus: "IPÒ",
    dashboardEvidenceStreamTitle: "ÀWỌN Ẹ̀RÍ TÍ A FIDÍ MÚLẸ̀ LỌ́WỌ́LỌ́WỌ́",
    dashboardNoEvidence:
      "Kò tíì sí ìròyìn aráàlú tí a fìdí múlẹ̀ fún àṣàyàn yìí rárá.",
    dashboardSubmitFirst: "FI ÌRÒYÌN FORM EC8A RÁNṢẸ́",
    dashboardOpenDossier: "WO ÌWÉ Ẹ̀RÍ",
    mapEyebrow: "ÀWÒRÁN MÁÀPÙ ORÍLẸ̀-ÈDÈ",
    mapTitle: "MÁÀPÙ ÀWỌN ÌBÙDÓ ÌDÌBÒ NÀÌJÍRÍÀ",
    mapDesc:
      "Wo ìwọ̀n ìròyìn Form EC8A ní ìpínlẹ̀ kọ̀ọ̀kan kí o sì tẹ ìpínlẹ̀ èyíkéyìí láti rí àlàyé kíkún.",
    mapToggleBoth: "Máàpù + Àwọn Àmì",
    mapToggleMarkers: "Àwọn Àmì Nìkan",
    mapLegendCorroborated: "A Fìdí Múlẹ̀",
    mapLegendVerification: "Lábẹ́ Àyẹ̀wò",
    mapLegendConflicting: "Ìyàtọ̀ Wà",
    mapLegendReceived: "A Ti Gbà",
    mapLegendEmpty: "Kò Tíì Sí Ìròyìn",
    mapDrawerZoneLabel: "AGBÈGBÈ ÌṢÈJỌBA",
    mapDrawerTotalPus: "ÀPAPỌ̀ ÌBÙDÓ ÌDÌBÒ",
    mapDrawerReportingPus: "ÌBÙDÓ TÓ Ń RÒYÌN",
    mapDrawerCorroborated: "A FÌDÍ MÚLẸ̀",
    mapDrawerConflicting: "ÌYÀTỌ̀ WÀ",
    mapDrawerOpenState: "ṢÍ PÁTÁKÓ ÌPÍNLẸ̀",
    mapDrawerNoState: "Yan ìpínlẹ̀ èyíkéyìí lórí máàpù láti wo àwọn nọ́ńbà àyẹ̀wò.",
    chart1Title: "ÀWỌN AGBÈGBÈ 6 ÀTI ÌPÍN ÌRÒYÌN",
    chart1Desc:
      "Àpapọ̀ ìbùdó ìdìbò INEC ní Ìpínlẹ̀ 36 + FCT ní ìfiwéra pẹ̀lú ìròyìn aráàlú.",
    chart2Title: "IPÒ ÀYẸ̀WÒ ÀTI Ọ̀NÀ ÌFÌRÁNṢẸ́",
    chart2Desc:
      "Gbogbo ìfìránṣẹ́ aráàlú tí a pín sí ipò àyẹ̀wò àti ọ̀nà ìfìránṣẹ́.",
    chart2Corroborated: "ÌBÙDÓ TÍ A FIDÍ MÚLẸ̀",
    chart2UnderVerification: "LÁBẸ́ ÀYẸ̀WÒ",
    chart2Conflicting: "ÌBÙDÓ ÌYÀTỌ̀",
    chart2TotalSubmissions: "ÀPAPỌ̀ ÌFÌRÁNṢẸ́",
    chart3Title: "ÀWỌN OLÙDÍJE INEC 2027 ({count})",
    chart3Desc:
      "Àwọn olùdíje tí a yọ láti inú ìwé INEC 2027 láàárín ẹgbẹ́ òṣèlú {parties} tí a forúkọsílẹ̀.",
    chart4Title: "ÀWỌN ẸGBẸ́ TÓ KÓPA JÙ ÀTI ÌYÀTỌ̀ ÈSÌ",
    chart4Desc:
      "Ìye olùdíje fún ẹgbẹ́ kọ̀ọ̀kan àti àpapọ̀ ìwádìí ìyàtọ̀.",
  },
  ig: {
    dashboardEyebrow: "NGOSỊ EZIOKWU MBA",
    dashboardTitle: "NGOSỊ NTỤLI AKA 2027",
    dashboardDesc:
      "Lee nnyefe Form EC8A ndị obodo n'ofe Steeti 36 + FCT, Ọkpụrụ Ọchịchị 774, Ogbe 8,809, na Ebe Ntụli Aka 176,846. A na-edobe ndekọ ndị obodo iche site na nke INEC.",
    dashboardBtnAssistant: "MEPEE ONYE ENYEMAKA DATA",
    dashboardBtnDiscrepancies: "NCHỌTA NDỊCHE",
    dashboardFilterLabel: "HỌỌRỌ SITE NA NTỤLI AKA 2027",
    dashboardAllElections: "Ntụli Aka 2027 Niile Jikọrọ Ọnụ",
    dashboardOpenMap: "MEPEE MÁÀPỤ̀",
    dashboardKpiPus: "EBE NTỤLI AKA MBA",
    dashboardKpiPusSub: "STEETI 36 + FCT · ỌKPỤRỤ ỌCHỊCHỊ 774",
    dashboardKpiCoverage: "OGOGO NNYEFE",
    dashboardKpiCoverageSub: "EBE {count} NA-EZIGA AKỤKỌ",
    dashboardKpiCorroborated: "EBE E KWENYERE",
    dashboardKpiCorroboratedSub: "ỌTỤTỤ NDỊ ÀMÀ KWADORO",
    dashboardKpiPending: "NA-ECHE NNYOCHA",
    dashboardKpiPendingSub: "NNYOCHA NA-AGA N'IHU",
    dashboardKpiConflict: "NDỊCHE / NLEBA ANYA",
    dashboardKpiConflictSub: "ECHEKWARA AKỤKỌ NIILE",
    dashboardDrillHierarchy: "NNYOCHA NKEBI NKEBI",
    dashboardDrillReset: "NKỌWA MBA NIILE",
    dashboardDrillSelectPrompt: "Pịa steeti ọ bụla n'okpuru ka ị hụ Ọkpụrụ Ọchịchị, Ogbe, na Ebe Ntụli Aka.",
    dashboardDrillLgasTitle: "ỌKPỤRỤ ỌCHỊCHỊ ({count})",
    dashboardDrillWardsTitle: "OGBE DỊ N'ỌKPỤRỤ ỌCHỊCHỊ ({count})",
    dashboardDrillPusTitle: "EBE NTỤLI AKA DỊ N'OGBE",
    dashboardDrillReportingTag: "NA-EZIGA",
    dashboardStateTableTitle: "NKỌWA STEETI Ọ BỤLA (STEETI 36 + FCT)",
    dashboardColState: "STEETI",
    dashboardColTotalPus: "EBE NIILE",
    dashboardColReporting: "NKE ZIGARA",
    dashboardColStatus: "ỌNỌDỤ",
    dashboardEvidenceStreamTitle: "IHE ÀKÀEBE E KWENYERE UGBU A",
    dashboardNoEvidence:
      "Enwebeghị akụkọ ndị obodo e kwadoro maka nhọrọ a ka ọ dị ugbu a.",
    dashboardSubmitFirst: "ZIGA AKỤKỌ FORM EC8A",
    dashboardOpenDossier: "LEE AKWỤKWỌ NNATA",
    mapEyebrow: "MÁÀPỤ̀ ALA NAỊJIRỊA",
    mapTitle: "MÁÀPỤ̀ EBE NTỤLI AKA NAỊJIRỊA",
    mapDesc:
      "Nyochaa ọnụ ọgụgụ nnyefe Form EC8A na steeti ọ bụla ma pịa steeti ọ bụla iji hụ nkọwa zuru ezu.",
    mapToggleBoth: "Máàpụ̀ + Akara",
    mapToggleMarkers: "Akara Naanị",
    mapLegendCorroborated: "E Kwenyere",
    mapLegendVerification: "Na-eche Nnyocha",
    mapLegendConflicting: "Nwere Ndịche",
    mapLegendReceived: "Anatala",
    mapLegendEmpty: "Enweghị Akụkọ Ka",
    mapDrawerZoneLabel: "MPAGHARA MBA",
    mapDrawerTotalPus: "EBE NTỤLI AKA NIILE",
    mapDrawerReportingPus: "EBE ZIGARA AKỤKỌ",
    mapDrawerCorroborated: "E KWENYERE",
    mapDrawerConflicting: "NWERE NDỊCHE",
    mapDrawerOpenState: "MEPEE NGOSỊ STEETI",
    mapDrawerNoState: "Họrọ steeti ọ bụla na máàpụ̀ iji hụ ọnụ ọgụgụ nnyocha.",
    chart1Title: "MPAGHARA 6 NA OGOGO NNYEFE",
    chart1Desc:
      "Ntụle ebe ntụli aka INEC na Steeti 36 + FCT tụnyere akụkọ ndị obodo.",
    chart2Title: "ỌNỌDỤ NNYOCHA NA ỤZỌ NNYEFE",
    chart2Desc:
      "Nnyefe ndị obodo e kewapụtara site n'ọnọdụ nnyocha na ụzọ e si tinye ya.",
    chart2Corroborated: "EBE E KWENYERE",
    chart2UnderVerification: "NA-ECHE NNYOCHA",
    chart2Conflicting: "EBE NWERE NDỊCHE",
    chart2TotalSubmissions: "NNYEFE NIILE",
    chart3Title: "NDỊ NA-AZỌ ỌKWA INEC 2027 ({count})",
    chart3Desc:
      "Ndị na-azọ ọkwa sitere na mbipụta INEC 2027 n'ime òtù {parties} e debanyere aha.",
    chart4Title: "ÒTÙ NDỌRỌNDỌRỌ NA NDỊCHE NSONAAZỤ",
    chart4Desc:
      "Ọnụ ọgụgụ ndị na-azọ ọkwa maka òtù ọ bụla na ndekọ ndịche.",
  },
  pcm: {
    dashboardEyebrow: "NATIONAL TRANSPARENCY DASHBOARD",
    dashboardTitle: "2027 ELECTION COVERAGE DASHBOARD",
    dashboardDesc:
      "Track citizen Form EC8A reports across Nigeria 36 States + FCT, 774 LGAs, 8,809 Wards, and 176,846 Polling Units. Citizen records dey stay separate from INEC results.",
    dashboardBtnAssistant: "OPEN ELECTION ASSISTANT",
    dashboardBtnDiscrepancies: "CHECK DIFFERENCES",
    dashboardFilterLabel: "FILTER BY 2027 ELECTION",
    dashboardAllElections: "All 2027 Elections Together",
    dashboardOpenMap: "OPEN NIGERIA MAP",
    dashboardKpiPus: "ALL POLLING UNITS",
    dashboardKpiPusSub: "36 STATES + FCT · 774 LGAS",
    dashboardKpiCoverage: "REPORT COVERAGE",
    dashboardKpiCoverageSub: "{count} POLLING UNITS DEY REPORT",
    dashboardKpiCorroborated: "CONFIRMED PUS",
    dashboardKpiCorroboratedSub: "MULTIPLE WITNESSES CONFIRM",
    dashboardKpiPending: "WAITING FOR CHECK",
    dashboardKpiPendingSub: "BLIND CHECK DEY GO ON",
    dashboardKpiConflict: "DIFFERENCE / REVIEW",
    dashboardKpiConflictSub: "ALL VERSIONS STILL DEY",
    dashboardDrillHierarchy: "STEP-BY-STEP DRILL-DOWN",
    dashboardDrillReset: "ALL NIGERIA VIEW",
    dashboardDrillSelectPrompt: "Tap any state below to check LGAs, Wards, and Polling Units.",
    dashboardDrillLgasTitle: "LOCAL GOVERNMENT AREAS ({count})",
    dashboardDrillWardsTitle: "WARDS INSIDE SELECTED LGA ({count})",
    dashboardDrillPusTitle: "POLLING UNITS INSIDE WARD",
    dashboardDrillReportingTag: "DEY REPORT",
    dashboardStateTableTitle: "STATE-BY-STATE COVERAGE (36 STATES + FCT)",
    dashboardColState: "STATE",
    dashboardColTotalPus: "TOTAL PUS",
    dashboardColReporting: "REPORTING",
    dashboardColStatus: "STATUS",
    dashboardEvidenceStreamTitle: "LIVE CONFIRMED EVIDENCE FEED",
    dashboardNoEvidence:
      "No confirmed citizen report don enter for this filter yet.",
    dashboardSubmitFirst: "SEND FORM EC8A REPORT",
    dashboardOpenDossier: "VIEW RECEIPT / RECORD",
    mapEyebrow: "LIVE NIGERIA MAP",
    mapTitle: "NIGERIA POLLING-UNIT COVERAGE MAP",
    mapDesc:
      "Check how citizen Form EC8A reports dey come in across states and tap any state to see full breakdown.",
    mapToggleBoth: "Map Shading + Pins",
    mapToggleMarkers: "Pins Only",
    mapLegendCorroborated: "Confirmed",
    mapLegendVerification: "Checking Ongoing",
    mapLegendConflicting: "Difference",
    mapLegendReceived: "Received",
    mapLegendEmpty: "No Report Yet",
    mapDrawerZoneLabel: "GEOPOLITICAL ZONE",
    mapDrawerTotalPus: "TOTAL POLLING UNITS",
    mapDrawerReportingPus: "REPORTING PUS",
    mapDrawerCorroborated: "CONFIRMED",
    mapDrawerConflicting: "DIFFERENCE",
    mapDrawerOpenState: "OPEN STATE DASHBOARD",
    mapDrawerNoState: "Tap any state for map to see verification numbers.",
    chart1Title: "GEOPOLITICAL ZONE COVERAGE (ALL 6 ZONES)",
    chart1Desc:
      "Official INEC polling-unit count across 36 States + FCT compared with confirmed citizen reports.",
    chart2Title: "VERIFICATION STATUS & REPORTING METHODS",
    chart2Desc:
      "Live citizen reports grouped by verification stage and capture method.",
    chart2Corroborated: "CONFIRMED PUs",
    chart2UnderVerification: "CHECKING ONGOING",
    chart2Conflicting: "DIFFERENCE PUs",
    chart2TotalSubmissions: "TOTAL REPORTS",
    chart3Title: "2027 INEC CANDIDATES BY CATEGORY ({count})",
    chart3Desc:
      "Verified 2027 candidates from official INEC list across {parties} registered parties.",
    chart4Title: "TOP PARTIES & DIFFERENCE SUMMARY",
    chart4Desc:
      "Candidate counts per political party and open comparison records.",
  },
};
