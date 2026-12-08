import type { SupportedLocale } from "./types.ts";

export interface SubmitStrings {
  submitEyebrow: string;
  submitTitle: string;
  submitDesc: string;
  submitStep1: string;
  submitStep2: string;
  submitStep3: string;
  submitStep1Short: string;
  submitStep2Short: string;
  submitStep3Short: string;
  submitStep1bEyebrow: string;
  submitStep1bTitle: string;
  submitStep1bDesc: string;
  submitStep2Eyebrow: string;
  submitStep2Title: string;
  submitModeCombinedTag: string;
  submitModeCombinedTitle: string;
  submitModeCombinedDesc: string;
  submitModeManualTag: string;
  submitModeManualTitle: string;
  submitModeManualDesc: string;
  submitModePhotoTag: string;
  submitModePhotoTitle: string;
  submitModePhotoDesc: string;
  submitLedgerPartiesHeading: string;
  submitPartySumLabel: string;
  submitSummaryHeading: string;
  submitAccreditedLabel: string;
  submitValidVotesLabel: string;
  submitRejectedLabel: string;
  submitTotalCastLabel: string;
  submitPhotoSectionHeading: string;
  submitPhotoUploadBtn: string;
  submitStep3Eyebrow: string;
  submitStep3Title: string;
  submitConfirmSealBtn: string;
  submitSealingBtn: string;
  submitBackBtn: string;
  submitContinueBtn: string;
  submitOfflineQueueNotice: string;
  locSwitcherEyebrow: string;
  locSwitcherTitle: string;
  locOption1Tag: string;
  locOption1Title: string;
  locOption1Empty: string;
  locOption2Tag: string;
  locOption2Title: string;
  locOption2Desc: string;
  locGpsCheckBtn: string;
  locGpsDeclineBtn: string;
}

export const SUBMIT_STRINGS: Record<SupportedLocale, SubmitStrings> = {
  en: {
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
    submitStep1bEyebrow: "STEP 1B · SELECT ELECTION CATEGORY (REQUIRED)",
    submitStep1bTitle: "Which election result are you documenting?",
    submitStep1bDesc:
      "VoteTrace loads strictly the political parties participating in the selected election and its official Form EC8A template.",
    submitStep2Eyebrow: "STEP 2 · CHOOSE REPORTING MODE",
    submitStep2Title: "How are you documenting this polling unit?",
    submitModeCombinedTag: "RECOMMENDED · FASTEST CORROBORATION",
    submitModeCombinedTitle: "Combined Entry (Figures + Photo)",
    submitModeCombinedDesc:
      "Type the announced party votes AND attach your Form EC8A photograph.",
    submitModeManualTag: "LOW BANDWIDTH · TEXT ONLY",
    submitModeManualTitle: "Manual Party Figures Only",
    submitModeManualDesc:
      "Record announced party scores and ballot totals without uploading an image.",
    submitModePhotoTag: "CAMERA FIRST · VISUAL EVIDENCE",
    submitModePhotoTitle: "Form EC8A Photograph Only",
    submitModePhotoDesc:
      "Upload the clear Form EC8A sheet for blind human reviewer transcription.",
    submitLedgerPartiesHeading: "Participating Political Parties",
    submitPartySumLabel: "SUM OF PARTY VOTES:",
    submitSummaryHeading: "OFFICIAL BALLOT SUMMARY TOTALS (FORM EC8A)",
    submitAccreditedLabel: "Accredited Voters (BVAS)",
    submitValidVotesLabel: "Total Valid Votes",
    submitRejectedLabel: "Rejected Ballots",
    submitTotalCastLabel: "Total Votes Cast",
    submitPhotoSectionHeading: "ATTACH FORM EC8A PHOTOGRAPH OR PDF",
    submitPhotoUploadBtn: "CHOOSE PHOTOGRAPH OR CAMERA",
    submitStep3Eyebrow: "STEP 3 · REVIEW, CRYPTOGRAPHIC HASH & SEAL",
    submitStep3Title: "Verify your exact figures before locking receipt",
    submitConfirmSealBtn: "CONFIRM & SEAL EVIDENCE RECEIPT",
    submitSealingBtn: "SEALING EVIDENCE...",
    submitBackBtn: "BACK",
    submitContinueBtn: "CONTINUE",
    submitOfflineQueueNotice:
      "Offline detected or queued locally: saved in IndexedDB outbox for automatic retry.",
    locSwitcherEyebrow: "STEP 1A · CONFIRM POLLING UNIT",
    locSwitcherTitle: "Where did you witness this announcement?",
    locOption1Tag: "OPTION 1 · FASTEST",
    locOption1Title: "Use saved polling unit",
    locOption1Empty: "No default polling unit saved yet",
    locOption2Tag: "OPTION 2 · TEMPORARY OVERRIDE",
    locOption2Title: "Choose another polling unit",
    locOption2Desc: "Report from any of Nigeria's 176,846 polling units.",
    locGpsCheckBtn: "CHECK GPS PROXIMITY (OPTIONAL)",
    locGpsDeclineBtn: "SKIP GPS CHECK",
  },
  ha: {
    submitEyebrow: "AIKA SHAIDAR JAMA'A",
    submitTitle: "AIKA SAKAMAKON FORM EC8A",
    submitDesc:
      "Shigar da alƙaluman da aka bayyana a rumfar zaɓe sannan ka adana hoton Form EC8A da tsaron SHA-256.",
    submitStep1: "1. WURI DA ZAƁE",
    submitStep2: "2. SHIGAR DA ALƘALUMA DA HOTO",
    submitStep3: "3. TABBATAR DA AIKAWA",
    submitStep1Short: "1. WURI",
    submitStep2Short: "2. ALƘALUMA",
    submitStep3Short: "3. TABBATAR",
    submitStep1bEyebrow: "MATAKI 1B · ZAƁI NAU'IN ZAƁE (WAJIBI)",
    submitStep1bTitle: "Wane sakamakon zaɓe kake rubutawa?",
    submitStep1bDesc:
      "VoteTrace tana loda jam'iyyun da ke takara a zaɓen da aka zaɓa kawai tare da tsarin Form EC8A na hukuma.",
    submitStep2Eyebrow: "MATAKI NA 2 · ZAƁI HANYAR AIKAWA",
    submitStep2Title: "Ta yaya za ka rubuta wannan rumfar zaɓen?",
    submitModeCombinedTag: "WANDA AKA FI SO · SAURIN TABBATARWA",
    submitModeCombinedTitle: "Haɗa Duka Biyu (Alƙaluma + Hoto)",
    submitModeCombinedDesc:
      "Rubuta ƙuri'un jam'iyyu da aka bayyana KUMA ka haɗa da hoton Form EC8A.",
    submitModeManualTag: "ƘARANCIN DATA · RUBUTU KAƊAI",
    submitModeManualTitle: "Alƙaluman Jam'iyyu Kaɗai",
    submitModeManualDesc:
      "Shigar da ƙuri'un jam'iyyu da jimillar ƙuri'u ba tare da ɗora hoto ba.",
    submitModePhotoTag: "KYAMARA FARKO · SHAIDAR HOTO",
    submitModePhotoTitle: "Hoton Form EC8A Kaɗai",
    submitModePhotoDesc:
      "Ɗora hoton Form EC8A mai kyau don masu tantancewa su karanta shi.",
    submitLedgerPartiesHeading: "Jam'iyyun Siyasar Da Ke Takara",
    submitPartySumLabel: "JIMILLAR ƘURI'UN JAM'IYYU:",
    submitSummaryHeading: "TAƘAITACCEN JIMILLAR ƘURI'U (FORM EC8A)",
    submitAccreditedLabel: "Masu Kaɗa Ƙuri'a (BVAS)",
    submitValidVotesLabel: "Sahihan Ƙuri'u",
    submitRejectedLabel: "Ƙuri'un Da Aka Soke",
    submitTotalCastLabel: "Jimillar Ƙuri'un Da Aka Kaɗa",
    submitPhotoSectionHeading: "HAƊA DA HOTON FORM EC8A KO PDF",
    submitPhotoUploadBtn: "ZAƁI HOTO KO KYAMARA",
    submitStep3Eyebrow: "MATAKI NA 3 · DUBAWA DA KULLE RASIT",
    submitStep3Title: "Tabbatar da alƙalumanka kafin kulle rasit ɗin shaida",
    submitConfirmSealBtn: "TABBATAR DA KULLE RASIT",
    submitSealingBtn: "ANA KULLE SHAIDA...",
    submitBackBtn: "KOMA BAYA",
    submitContinueBtn: "CI GABA",
    submitOfflineQueueNotice:
      "Babu intanet ko an adana a layi: an ajiye a cikin IndexedDB don turawa da zarar layi ya dawo.",
    locSwitcherEyebrow: "MATAKI 1A · TABBATAR DA RUMFAR ZAƁE",
    locSwitcherTitle: "A ina ka shaida wannan sanarwar?",
    locOption1Tag: "ZAƁI NA 1 · MAFI SAURI",
    locOption1Title: "Yi amfani da rumfar da aka adana",
    locOption1Empty: "Ba a adana rumfar zaɓe tukuna ba",
    locOption2Tag: "ZAƁI NA 2 · CANZA WURI",
    locOption2Title: "Zaɓi wata rumfar zaɓe",
    locOption2Desc: "Aika rahoto daga kowace rumfar zaɓe cikin 176,846 a Najeriya.",
    locGpsCheckBtn: "DUBA KUSANCIN GPS (NA ZAƁI)",
    locGpsDeclineBtn: "TSALLAKE GPS",
  },
  yo: {
    submitEyebrow: "FÍFÌRÁNṢẸ́ Ẹ̀RÍ ARÁÀLÚ",
    submitTitle: "FI ÈSÌ FORM EC8A RÁNṢẸ́",
    submitDesc:
      "Kọ àwọn nọ́ńbà tí a kéde ní ìbùdó ìdìbò kí o sì pa àwòrán Form EC8A mọ́ pẹ̀lú ààbò SHA-256.",
    submitStep1: "1. ÌBÙDÓ ÀTI ÌDÌBÒ",
    submitStep2: "2. NỌ́ŃBÀ ÀTI ÀWÒRÁN",
    submitStep3: "3. FIDÍ MÚLẸ̀ KÍ O FI RÁNṢẸ́",
    submitStep1Short: "1. ÌBÙDÓ",
    submitStep2Short: "2. NỌ́ŃBÀ",
    submitStep3Short: "3. FIDÍ MÚLẸ̀",
    submitStep1bEyebrow: "ÌPÈLÈ 1B · YAN IRÚ ÌDÌBÒ (PÀTÀKÌ)",
    submitStep1bTitle: "Èsì ìdìbò wo ni o ń kọ sílẹ̀?",
    submitStep1bDesc:
      "VoteTrace ń gbé àwọn ẹgbẹ́ òṣèlú tó ń díje nínú ìdìbò yìí nìkan jáde pẹ̀lú àpẹẹrẹ Form EC8A.",
    submitStep2Eyebrow: "ÌPÈLÈ 2 · YAN Ọ̀NÀ ÌFÌRÁNṢẸ́",
    submitStep2Title: "Báwo ni o ṣe fẹ́ ṣe àkọsílẹ̀ ìbùdó yìí?",
    submitModeCombinedTag: "ÈYÍ TÓ DÁRA JÙ · ÌDÁNILÓJÚ KÍÁKÍÁ",
    submitModeCombinedTitle: "Méjèèjì Papọ̀ (Nọ́ńbà + Àwòrán)",
    submitModeCombinedDesc:
      "Kọ ìbò àwọn ẹgbẹ́ tí a kéde KÍ O SÌ fi àwòrán Form EC8A kún un.",
    submitModeManualTag: "DÁTÀ KÉKERÉ · KÍKỌ NÌKAN",
    submitModeManualTitle: "Nọ́ńbà Àwọn Ẹgbẹ́ Nìkan",
    submitModeManualDesc:
      "Kọ ìbò àwọn ẹgbẹ́ àti àpapọ̀ ìbò sílẹ̀ láì gbé àwòrán sókè.",
    submitModePhotoTag: "KÁMẸ́RÀ ÀKỌ́KỌ́ · Ẹ̀RÍ ÀWÒRÁN",
    submitModePhotoTitle: "Àwòrán Form EC8A Nìkan",
    submitModePhotoDesc:
      "Gbé àwòrán Form EC8A tó mọ́ kedere sókè fún àyẹ̀wò àwọn olùyẹ̀wò.",
    submitLedgerPartiesHeading: "Àwọn Ẹgbẹ́ Òṣèlú Tó Ń Díje",
    submitPartySumLabel: "ÀPAPỌ̀ ÌBÒ ÀWỌN ẸGBẸ́:",
    submitSummaryHeading: "ÀKÓPỌ̀ ÀPAPỌ̀ ÌWÉ ÌDÌBÒ (FORM EC8A)",
    submitAccreditedLabel: "Àwọn Olùdìbò Tó Jẹ́rìí (BVAS)",
    submitValidVotesLabel: "Àpapọ̀ Ìbò Tó Yẹ",
    submitRejectedLabel: "Àwọn Ìbò Tí A Kọ̀",
    submitTotalCastLabel: "Àpapọ̀ Ìbò Tí A Dì",
    submitPhotoSectionHeading: "FI ÀWÒRÁN FORM EC8A TÀBÍ PDF KÚN UN",
    submitPhotoUploadBtn: "YAN ÀWÒRÁN TÀBÍ KÁMẸ́RÀ",
    submitStep3Eyebrow: "ÌPÈLÈ 3 · ÀYẸ̀WÒ ÀTI ÌFÌDÍ MÚLẸ̀",
    submitStep3Title: "Ṣàyẹ̀wò gbogbo nọ́ńbà rẹ kí o tó tì ìwé ẹ̀rí mọ́",
    submitConfirmSealBtn: "FIDÍ MÚLẸ̀ KÍ O TÌ ÌWÉ Ẹ̀RÍ MỌ́",
    submitSealingBtn: "Ń TÌ Ẹ̀RÍ MỌ́...",
    submitBackBtn: "PADÀ SẸ́YÌN",
    submitContinueBtn: "TẸ̀SÍWÁJÚ",
    submitOfflineQueueNotice:
      "Kò sí ìkànnì lọ́wọ́lọ́wọ́: a tọ́jú rẹ̀ sínú IndexedDB láti fi ránṣẹ́ láìpẹ́.",
    locSwitcherEyebrow: "ÌPÈLÈ 1A · FIDÍ ÌBÙDÓ ÌDÌBÒ MÚLẸ̀",
    locSwitcherTitle: "Níbo ni o ti gbọ́ ìkéde èsì yìí?",
    locOption1Tag: "ÀṢÀÀYÀN 1 · Ó YÁ JÙ",
    locOption1Title: "Lo ìbùdó tí a tọ́jú",
    locOption1Empty: "Kò sí ìbùdó ìdìbò tí a tọ́jú síbẹ̀",
    locOption2Tag: "ÀṢÀÀYÀN 2 · YÍ ÌBÙDÓ PADÀ",
    locOption2Title: "Yan ìbùdó ìdìbò mìíràn",
    locOption2Desc: "Fi ìròyìn ránṣẹ́ láti èyíkéyìí nínú ìbùdó 176,846 ní Nàìjíríà.",
    locGpsCheckBtn: "ṢÀYẸ̀WÒ ÌSÚNMỌ́ GPS (ÀṢÀÀYÀN)",
    locGpsDeclineBtn: "FO GPS RÈ",
  },
  ig: {
    submitEyebrow: "NNYEFE IHE ÀKÀEBE NDỊ OBODO",
    submitTitle: "ZIGA NSONAAZỤ FORM EC8A",
    submitDesc:
      "Tinye ọnụ ọgụgụ e kwupụtara n'ebe ntụli aka ma chekwaa foto Form EC8A site na nchebe SHA-256.",
    submitStep1: "1. EBE NA NTỤLI AKA",
    submitStep2: "2. TINYE ỌNỤ ỌGỤGỤ NA FOTO",
    submitStep3: "3. KWENYE MA ZIGA",
    submitStep1Short: "1. EBE",
    submitStep2Short: "2. ỌNỤ ỌGỤGỤ",
    submitStep3Short: "3. KWENYE",
    submitStep1bEyebrow: "NZỌỤKWỤ 1B · HỌRỌ ỤDỊ NTỤLI AKA (DỊ MKPA)",
    submitStep1bTitle: "Kedu nsonaazụ ntụli aka ị na-edepụta?",
    submitStep1bDesc:
      "VoteTrace na-ewepụta naanị òtù ndọrọndọrọ na-azọ ọkwa na ntụli aka ahụ na akwụkwọ Form EC8A ya.",
    submitStep2Eyebrow: "NZỌỤKWỤ 2 · HỌRỌ ỤZỌ NNYEFE",
    submitStep2Title: "Kedu otu ị chọrọ isi zipụ akụkọ ebe ntụli aka a?",
    submitModeCombinedTag: "KACHASỊ MMA · NKWENYE NGWA NGWA",
    submitModeCombinedTitle: "Jikọta Ha Abụọ (Ọnụ Ọgụgụ + Foto)",
    submitModeCombinedDesc:
      "Depụta vootu òtù e kwupụtara MA tinye foto Form EC8A gị.",
    submitModeManualTag: "OBERE DATA · EDEMEDE NAANỊ",
    submitModeManualTitle: "Ọnụ Ọgụgụ Òtù Naanị",
    submitModeManualDesc:
      "Tinye vootu òtù na nchịkọta vootu n'ebughị foto.",
    submitModePhotoTag: "IGWEFOTO MBỤ · IHE ÀKÀEBE FOTO",
    submitModePhotoTitle: "Foto Form EC8A Naanị",
    submitModePhotoDesc:
      "Bulite foto Form EC8A doro anya ka ndị nnyocha gụọ ya n'onwe ha.",
    submitLedgerPartiesHeading: "Òtù Ndọrọndọrọ Na-azọ Ọkwa",
    submitPartySumLabel: "NCHỊKỌTA VOOTU ÒTÙ:",
    submitSummaryHeading: "NCHỊKỌTA VOOTU NKE GỌỌMENTỊ (FORM EC8A)",
    submitAccreditedLabel: "Ndị E Nyere Ikike Ntụli Aka (BVAS)",
    submitValidVotesLabel: "Vootu Ziri Ezi Niile",
    submitRejectedLabel: "Vootu A Jụrụ",
    submitTotalCastLabel: "Vootu Niile E Tinyere",
    submitPhotoSectionHeading: "TINYE FOTO FORM EC8A MA Ọ BỤ PDF",
    submitPhotoUploadBtn: "HỌRỌ FOTO MA Ọ BỤ IGWEFOTO",
    submitStep3Eyebrow: "NZỌỤKWỤ 3 · NLEBA ANYA NA NKPỌCHI AKWỤKWỌ NNATA",
    submitStep3Title: "Nyochaa ọnụ ọgụgụ gị tupu ị kpọchie akwụkwọ nnata",
    submitConfirmSealBtn: "KWENYE MA KPỌCHIE IHE ÀKÀEBE",
    submitSealingBtn: "NA-AKPỌCHI IHE ÀKÀEBE...",
    submitBackBtn: "LAGHACHI AZỤ",
    submitContinueBtn: "GAWA N'IHU",
    submitOfflineQueueNotice:
      "Intanetị adịghị ugbu a: e chekwara ya na IndexedDB iji ziga na akpaghị aka mgbe njikọ laghachiri.",
    locSwitcherEyebrow: "NZỌỤKWỤ 1A · KWENYE EBE NTỤLI AKA",
    locSwitcherTitle: "Ebee ka ị nụrụ nkwupụta nsonaazụ a?",
    locOption1Tag: "NHỌRỌ 1 · KACHASỊ NGWA",
    locOption1Title: "Jiri ebe e chekwara",
    locOption1Empty: "Enweghị ebe ntụli aka e chekwara ka",
    locOption2Tag: "NHỌRỌ 2 · HỌRỌ EBE ỌZỌ",
    locOption2Title: "Họrọ ebe ntụli aka ọzọ",
    locOption2Desc: "Ziga akụkọ site n'ebe ọ bụla n'ime ebe 176,846 na Naịjirịa.",
    locGpsCheckBtn: "LELEE EBE GPS (NHỌRỌ)",
    locGpsDeclineBtn: "WỤGA GPS",
  },
  pcm: {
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
    submitStep1bEyebrow: "STEP 1B · PICK ELECTION CATEGORY (REQUIRED)",
    submitStep1bTitle: "Which election result you wan send?",
    submitStep1bDesc:
      "VoteTrace go load only the political parties wey dey contest for that election plus official Form EC8A layout.",
    submitStep2Eyebrow: "STEP 2 · CHOOSE HOW YOU WAN REPORT",
    submitStep2Title: "How you wan document this polling unit?",
    submitModeCombinedTag: "BEST OPTION · FAST CONFIRMATION",
    submitModeCombinedTitle: "Do Both Together (Numbers + Photo)",
    submitModeCombinedDesc:
      "Type the party votes wey dem announce AND attach your Form EC8A photo.",
    submitModeManualTag: "SMALL DATA · TYPING ONLY",
    submitModeManualTitle: "Type Party Figures Only",
    submitModeManualDesc:
      "Record party votes and ballot totals without uploading picture.",
    submitModePhotoTag: "CAMERA FIRST · PHOTO PROOF",
    submitModePhotoTitle: "Form EC8A Photo Only",
    submitModePhotoDesc:
      "Upload clear Form EC8A picture make independent reviewers type am.",
    submitLedgerPartiesHeading: "Political Parties Inside Contest",
    submitPartySumLabel: "TOTAL PARTY VOTES:",
    submitSummaryHeading: "OFFICIAL BALLOT TOTALS (FORM EC8A)",
    submitAccreditedLabel: "Accredited Voters (BVAS)",
    submitValidVotesLabel: "Total Valid Votes",
    submitRejectedLabel: "Rejected Ballots",
    submitTotalCastLabel: "Total Votes Cast",
    submitPhotoSectionHeading: "ATTACH FORM EC8A PHOTO OR PDF",
    submitPhotoUploadBtn: "PICK PHOTO OR CAMERA",
    submitStep3Eyebrow: "STEP 3 · CHECK EVERYTHING & LOCK RECEIPT",
    submitStep3Title: "Check all your numbers well before locking receipt",
    submitConfirmSealBtn: "CONFIRM & LOCK EVIDENCE RECEIPT",
    submitSealingBtn: "DEY LOCK EVIDENCE...",
    submitBackBtn: "GO BACK",
    submitContinueBtn: "CONTINUE",
    submitOfflineQueueNotice:
      "Network no dey or queue active: saved inside IndexedDB make e send once network come back.",
    locSwitcherEyebrow: "STEP 1A · CONFIRM POLLING UNIT",
    locSwitcherTitle: "Where you watch this result announcement?",
    locOption1Tag: "OPTION 1 · FASTEST",
    locOption1Title: "Use my saved polling unit",
    locOption1Empty: "You never save any polling unit yet",
    locOption2Tag: "OPTION 2 · PICK ANOTHER PU",
    locOption2Title: "Choose another polling unit",
    locOption2Desc: "Report from any of Nigeria 176,846 polling units.",
    locGpsCheckBtn: "CHECK GPS DISTANCE (OPTIONAL)",
    locGpsDeclineBtn: "SKIP GPS CHECK",
  },
};
