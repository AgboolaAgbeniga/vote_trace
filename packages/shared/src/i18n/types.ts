/**
 * Core localization primitives and parameter interpolation helper.
 * Pure TypeScript, zero runtime imports, Unicode NFC compliant.
 */

export const SUPPORTED_LOCALES = ["en", "ha", "yo", "ig", "pcm"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_DISPLAY_NAMES: Record<SupportedLocale, string> = {
  en: "English",
  ha: "Hausa",
  yo: "Yorùbá",
  ig: "Igbo",
  pcm: "Nigerian Pidgin",
};

/**
 * Replaces `{key}` placeholders in localized strings safely so word order can
 * vary naturally across English, Hausa, Yorùbá, Igbo, and Nigerian Pidgin.
 */
export function tf(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}
