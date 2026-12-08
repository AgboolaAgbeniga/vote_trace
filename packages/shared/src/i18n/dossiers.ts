import type { SupportedLocale } from "./types.ts";

export interface DossierStrings {
  recEyebrow: string;
  recSubmissionId: string;
  recTimestamp: string;
  recElection: string;
  recPollingUnit: string;
  recWorkflow: string;
  recLocationStatus: string;
  recManualHeading: string;
  recAccredited: string;
  recValidVotes: string;
  recRejected: string;
  recTotalCast: string;
  recSheetCheckLabel: string;
  puDossierDownloadBtn: string;
  puDossierSubmitBtn: string;
  puDossierBackBtn: string;
  puDossierConsensusHeading: string;
  puDossierOfficialHeading: string;
  discDossierBackBtn: string;
  discDossierDownloadBtn: string;
  discDossierCitizenVsInecHeading: string;
}

export const DOSSIER_STRINGS: Record<SupportedLocale, DossierStrings> = {
  en: {
    recEyebrow: "IMMUTABLE EVIDENCE RECEIPT",
    recSubmissionId: "SUBMISSION ID",
    recTimestamp: "SERVER RECEIPT TIMESTAMP",
    recElection: "ELECTION",
    recPollingUnit: "POLLING UNIT",
    recWorkflow: "REPORTING WORKFLOW",
    recLocationStatus: "LOCATION STATUS",
    recManualHeading: "CITIZEN-ENTERED FIGURES (PRESERVED INDEPENDENTLY OF AI)",
    recAccredited: "ACCREDITED VOTERS",
    recValidVotes: "TOTAL VALID VOTES",
    recRejected: "REJECTED BALLOTS",
    recTotalCast: "TOTAL VOTES CAST",
    recSheetCheckLabel: "INDEPENDENT VERIFICATION STATUS",
    puDossierDownloadBtn: "DOWNLOAD EVIDENCE PACKAGE (JSON + SHA-256)",
    puDossierSubmitBtn: "SUBMIT REPORT FOR THIS PU",
    puDossierBackBtn: "BACK TO DASHBOARD",
    puDossierConsensusHeading:
      "CITIZEN EVIDENCE CLUSTERS (ALL COMPETING RECORDS PRESERVED)",
    puDossierOfficialHeading: "OFFICIAL INEC RECORD COMPARISON",
    discDossierBackBtn: "BACK TO DISCREPANCY EXPLORER",
    discDossierDownloadBtn: "DOWNLOAD POLLING-UNIT EVIDENCE PACKAGE",
    discDossierCitizenVsInecHeading:
      "PARTY-BY-PARTY CITIZEN CONSENSUS VS OFFICIAL INEC RECORD",
  },
  ha: {
    recEyebrow: "RASIT ƊIN SHAIDA MARA CANZAWA",
    recSubmissionId: "LAMBAR RAHOTO",
    recTimestamp: "LOKACIN KARƁA A UWAR GARKE",
    recElection: "ZAƁE",
    recPollingUnit: "RUMFAR ZAƁE",
    recWorkflow: "HANYAR AIKAWA",
    recLocationStatus: "MATSAYIN WURI",
    recManualHeading: "ALƘALUMAN DA ƊAN ƘASA YA SHIGAR (BABU SHIGOWAR AI)",
    recAccredited: "MASU KAƊA ƘURI'A (BVAS)",
    recValidVotes: "SAHIHAN ƘURI'U",
    recRejected: "ƘURI'UN DA AKA SOKE",
    recTotalCast: "JIMILLAR ƘURI'U",
    recSheetCheckLabel: "MATSAYIN TANTANCEWA MAI ZAMAN KANTA",
    puDossierDownloadBtn: "SAUKE KUNDIN SHAIDA (JSON + SHA-256)",
    puDossierSubmitBtn: "AIKA RAHOTO GA WANNAN RUMFA",
    puDossierBackBtn: "KOMA ALLON BAYANI",
    puDossierConsensusHeading:
      "TARIN SHAIDUN JAMA'A (AN ADANA DUKKAN RA'AYOYI)",
    puDossierOfficialHeading: "KWATANTA DA SAKAMAKON INEC NA HUKUMA",
    discDossierBackBtn: "KOMA MAI DUBA BAMBANCE-BAMBANCE",
    discDossierDownloadBtn: "SAUKE KUNDIN SHAIDAR RUMFAR ZAƁE",
    discDossierCitizenVsInecHeading:
      "KWATANTA ƘURI'UN JAMA'A DA NA INEC JAM'IYYA BAYAN JAM'IYYA",
  },
  yo: {
    recEyebrow: "ÌWÉ Ẹ̀RÍ TÍ KÒ ṢE É YÍ PADÀ",
    recSubmissionId: "ÌDÁNIMỌ̀ ÌFÌRÁNṢẸ́",
    recTimestamp: "ÀKÓKÒ TÍ A GBÀ Á",
    recElection: "ÌDÌBÒ",
    recPollingUnit: "ÌBÙDÓ ÌDÌBÒ",
    recWorkflow: "Ọ̀NÀ ÌFÌRÁNṢẸ́",
    recLocationStatus: "IPÒ ÀÀYÈ",
    recManualHeading: "ÀWỌN NỌ́ŃBÀ TÍ ARÁÀLÚ KỌ (LÁÌ LO AI)",
    recAccredited: "ÀWỌN OLÙDÌBÒ BVAS",
    recValidVotes: "ÀPAPỌ̀ ÌBÒ TÓ YẸ",
    recRejected: "ÀWỌN ÌBÒ TÍ A KỌ̀",
    recTotalCast: "ÀPAPỌ̀ ÌBÒ TÍ A DÌ",
    recSheetCheckLabel: "IPÒ ÀYẸ̀WÒ ÒMÌNIRA",
    puDossierDownloadBtn: "GBÀ ÀPÒ Ẹ̀RÍ (JSON + SHA-256)",
    puDossierSubmitBtn: "FI ÌRÒYÌN RÁNṢẸ́ FÚN ÌBÙDÓ YÌÍ",
    puDossierBackBtn: "PADÀ SÍ PÁTÁKÓ ÌRÒYÌN",
    puDossierConsensusHeading:
      "ÀKÓJỌ Ẹ̀RÍ ARÁÀLÚ (GBOGBO ÌRÒYÌN WÀ NÍ ÌPAMỌ́)",
    puDossierOfficialHeading: "ÌFIWÉRA PẸ̀LÚ ÀKỌSÍLẸ̀ INEC",
    discDossierBackBtn: "PADÀ SÍ OLÙṢÀWÁRÍ ÌYÀTỌ̀",
    discDossierDownloadBtn: "GBÀ ÀPÒ Ẹ̀RÍ ÌBÙDÓ ÌDÌBÒ",
    discDossierCitizenVsInecHeading:
      "ÌFIWÉRA ÈSÌ ARÁÀLÚ PẸ̀LÚ TI INEC NÍ ẸGBẸ́-ẸGBẸ́",
  },
  ig: {
    recEyebrow: "AKWỤKWỌ NNATA IHE ÀKÀEBE ECHEDORO",
    recSubmissionId: "NJIRIMARA NNYEFE",
    recTimestamp: "OGE ANATARA YA",
    recElection: "NTỤLI AKA",
    recPollingUnit: "EBE NTỤLI AKA",
    recWorkflow: "ỤZỌ NNYEFE",
    recLocationStatus: "ỌNỌDỤ EBE",
    recManualHeading: "ỌNỤ ỌGỤGỤ NDỊ OBODO TINYERE (N'ENWEGHỊ AI)",
    recAccredited: "NDỊ E NYERE IKE (BVAS)",
    recValidVotes: "VOOTU ZIRI EZI NIILE",
    recRejected: "VOOTU A JỤRỤ",
    recTotalCast: "VOOTU NIILE E TINYERE",
    recSheetCheckLabel: "ỌNỌDỤ NNYOCHA NKE ONWE",
    puDossierDownloadBtn: "BUDATA NGWUGWU IHE ÀKÀEBE (JSON + SHA-256)",
    puDossierSubmitBtn: "ZIGA AKỤKỌ MAKA EBE A",
    puDossierBackBtn: "LAGHACHI NA NGOSỊ ỌHA",
    puDossierConsensusHeading:
      "ÌGWÈ IHE ÀKÀEBE NDỊ OBODO (ECHEKWARA AKỤKỌ NIILE)",
    puDossierOfficialHeading: "NTỤLE NSONAAZỤ INEC NKE GỌỌMENTỊ",
    discDossierBackBtn: "LAGHACHI NA NCHỌTA NDỊCHE",
    discDossierDownloadBtn: "BUDATA NGWUGWU IHE ÀKÀEBE EBE NTỤLI AKA",
    discDossierCitizenVsInecHeading:
      "NTỤLE VOOTU NDỊ OBODO NA NKE INEC N'ÒTÙ N'ÒTÙ",
  },
  pcm: {
    recEyebrow: "PERMANENT EVIDENCE RECEIPT",
    recSubmissionId: "SUBMISSION ID",
    recTimestamp: "SERVER RECEIVED TIME",
    recElection: "ELECTION",
    recPollingUnit: "POLLING UNIT",
    recWorkflow: "REPORTING MODE",
    recLocationStatus: "LOCATION STATUS",
    recManualHeading: "FIGURES WEY CITIZEN TYPE (PROTECTED SEPARATELY)",
    recAccredited: "ACCREDITED VOTERS",
    recValidVotes: "TOTAL VALID VOTES",
    recRejected: "REJECTED BALLOTS",
    recTotalCast: "TOTAL VOTES CAST",
    recSheetCheckLabel: "INDEPENDENT VERIFICATION STATUS",
    puDossierDownloadBtn: "DOWNLOAD EVIDENCE BUNDLE (JSON + SHA-256)",
    puDossierSubmitBtn: "SEND REPORT FOR THIS PU",
    puDossierBackBtn: "BACK TO DASHBOARD",
    puDossierConsensusHeading:
      "CITIZEN EVIDENCE GROUPS (EVERY VERSION KEPT SAFE)",
    puDossierOfficialHeading: "OFFICIAL INEC RECORD COMPARISON",
    discDossierBackBtn: "BACK TO DIFFERENCE EXPLORER",
    discDossierDownloadBtn: "DOWNLOAD POLLING-UNIT EVIDENCE BUNDLE",
    discDossierCitizenVsInecHeading:
      "PARTY-BY-PARTY CITIZEN REPORTS VS OFFICIAL INEC RECORD",
  },
};
