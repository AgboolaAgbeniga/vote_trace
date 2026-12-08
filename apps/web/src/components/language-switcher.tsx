"use client";

import {
  LOCALE_DISPLAY_NAMES,
  SUPPORTED_LOCALES,
  type SupportedLocale,
} from "@votetrace/shared";
import { useLocale } from "@/lib/locale-context";
import { Globe } from "lucide-react";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useLocale();

  return (
    <div className="inline-flex items-center gap-1.5">
      <Globe className="h-3.5 w-3.5 text-vt-green" aria-hidden="true" />
      <label htmlFor={compact ? "vt-lang-compact" : "vt-lang-full"} className="sr-only">
        Select Language
      </label>
      <select
        id={compact ? "vt-lang-compact" : "vt-lang-full"}
        aria-label="Select interface language"
        value={locale}
        onChange={(e) => setLocale(e.target.value as SupportedLocale)}
        className={`rounded-full border border-vt-frame bg-white font-mono text-xs font-bold uppercase tracking-[1.2px] text-vt-white hover:border-vt-green focus:border-vt-green focus:outline-none ${
          compact ? "min-h-[40px] px-2.5 py-1.5" : "min-h-[44px] w-full px-3.5 py-2"
        }`}
      >
        {SUPPORTED_LOCALES.map((code) => (
          <option key={code} value={code} className="bg-white text-vt-white">
            {compact ? code.toUpperCase() : `${code.toUpperCase()} - ${LOCALE_DISPLAY_NAMES[code]}`}
          </option>
        ))}
      </select>
    </div>
  );
}
