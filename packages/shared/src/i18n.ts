/**
 * VoteTrace Nigeria - Modular 5-Language Pure-Orthography i18n Engine.
 *
 * Composes strictly typed domain dictionaries across all 5 languages aligned
 * with UserProfile.preferredLanguage: English (en), Hausa (ha), Yorùbá (yo),
 * Igbo (ig), and Nigerian Pidgin (pcm). Zero em-dashes, Unicode NFC safe.
 */
import { ACCOUNT_STRINGS, type AccountStrings } from "./i18n/account.ts";
import { COMMON_STRINGS, type CommonStrings } from "./i18n/common.ts";
import { DASHBOARD_STRINGS, type DashboardStrings } from "./i18n/dashboard.ts";
import { DOSSIER_STRINGS, type DossierStrings } from "./i18n/dossiers.ts";
import { EXPLORER_STRINGS, type ExplorerStrings } from "./i18n/explorers.ts";
import { LANDING_STRINGS, type LandingStrings } from "./i18n/landing.ts";
import { PORTAL_STRINGS, type PortalStrings } from "./i18n/portals.ts";
import { SUBMIT_STRINGS, type SubmitStrings } from "./i18n/submit.ts";
import {
  LOCALE_DISPLAY_NAMES,
  SUPPORTED_LOCALES,
  tf,
  type SupportedLocale,
} from "./i18n/types.ts";

export {
  SUPPORTED_LOCALES,
  LOCALE_DISPLAY_NAMES,
  tf,
  type SupportedLocale,
};

export type CivicUiStrings = CommonStrings &
  LandingStrings &
  DashboardStrings &
  ExplorerStrings &
  SubmitStrings &
  AccountStrings &
  DossierStrings &
  PortalStrings;

function buildLocaleBundle(loc: SupportedLocale): CivicUiStrings {
  return {
    ...COMMON_STRINGS[loc],
    ...LANDING_STRINGS[loc],
    ...DASHBOARD_STRINGS[loc],
    ...EXPLORER_STRINGS[loc],
    ...SUBMIT_STRINGS[loc],
    ...ACCOUNT_STRINGS[loc],
    ...DOSSIER_STRINGS[loc],
    ...PORTAL_STRINGS[loc],
  };
}

export const UI_TRANSLATIONS: Record<SupportedLocale, CivicUiStrings> = {
  en: buildLocaleBundle("en"),
  ha: buildLocaleBundle("ha"),
  yo: buildLocaleBundle("yo"),
  ig: buildLocaleBundle("ig"),
  pcm: buildLocaleBundle("pcm"),
};

export function isSupportedLocale(
  val: string | null | undefined
): val is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(val ?? "");
}

export function getTranslations(locale?: string | null): CivicUiStrings {
  if (isSupportedLocale(locale)) {
    return UI_TRANSLATIONS[locale];
  }
  return UI_TRANSLATIONS.en;
}
