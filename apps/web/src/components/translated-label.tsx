"use client";

import type { CivicUiStrings } from "@votetrace/shared";
import { useLocale } from "@/lib/locale-context";

/**
 * Tiny client leaf that renders a reactive 5-language string inside Server Components
 * without converting entire server-rendered dossiers into heavy client bundles.
 */
export function TranslatedText({
  k,
  suffix = "",
}: {
  k: keyof CivicUiStrings;
  suffix?: string;
}) {
  const { t } = useLocale();
  return <>{suffix ? `${t[k]} ${suffix}` : t[k]}</>;
}
