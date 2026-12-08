"use client";

import {
  LOCALE_DISPLAY_NAMES,
  SUPPORTED_LOCALES,
  type SupportedLocale,
} from "@votetrace/shared";
import { useLocale } from "@/lib/locale-context";
import { ChevronDown, Globe } from "lucide-react";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useLocale();

  return (
    <div
      className={`relative inline-flex items-center rounded-full border border-vt-frame bg-white transition-colors hover:border-vt-green focus-within:border-vt-green focus-within:ring-1 focus-within:ring-vt-green ${
        compact ? "h-10" : "h-11 w-full"
      }`}
    >
      <Globe
        className="pointer-events-none absolute left-3 h-4 w-4 shrink-0 text-vt-green"
        aria-hidden="true"
      />
      <label
        htmlFor={compact ? "vt-lang-compact" : "vt-lang-full"}
        className="sr-only"
      >
        Select Language
      </label>
      <select
        id={compact ? "vt-lang-compact" : "vt-lang-full"}
        aria-label="Select interface language"
        value={locale}
        onChange={(e) => setLocale(e.target.value as SupportedLocale)}
        className={`h-full w-full cursor-pointer appearance-none rounded-full bg-transparent pl-9 pr-8 font-mono text-xs font-bold uppercase tracking-[1.2px] text-vt-white focus:outline-none ${
          compact ? "min-w-[82px]" : ""
        }`}
      >
        {SUPPORTED_LOCALES.map((code) => (
          <option key={code} value={code} className="bg-white text-vt-white">
            {compact
              ? code.toUpperCase()
              : `${code.toUpperCase()} - ${LOCALE_DISPLAY_NAMES[code]}`}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 shrink-0 text-vt-secondary"
        aria-hidden="true"
      />
    </div>
  );
}
