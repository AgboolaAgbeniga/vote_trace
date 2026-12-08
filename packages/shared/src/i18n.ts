/**
 * VoteTrace Nigeria - Phase 8 Multi-Language Civic Localization Bundles.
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
  pcm: "Pidgin",
};

export interface CivicUiStrings {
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
  neutralityBanner: string;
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
    neutralityBanner:
      "VoteTrace Nigeria preserves citizen Form EC8A evidence separately from official INEC results and never declares election winners.",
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
    neutralityBanner:
      "VoteTrace Nigeria tana adana shaidar Form EC8A ta jama'a daban da sakamakon INEC kuma ba ta taba bayyana wanda ya lashe zabe ba.",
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
    neutralityBanner:
      "VoteTrace Nigeria n toju eri Form EC8A awon araalu loto kuro lara esi INEC, ko si kede eni ti o bori ninu idibo rara.",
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
    neutralityBanner:
      "VoteTrace Nigeria na-echekwa ihe akaebe Form EC8A ndi obodo iche site na nsomputa INEC ma o dighi mgbe o na-ekwupụta onye meriri.",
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
    neutralityBanner:
      "VoteTrace Nigeria dey keep citizen Form EC8A evidence separate from official INEC result and we no dey ever declare election winner.",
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
