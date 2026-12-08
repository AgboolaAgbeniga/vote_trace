"use client";

import { useEffect, useRef, useState } from "react";
import {
  LOCALE_DISPLAY_NAMES,
  SUPPORTED_LOCALES,
  type SupportedLocale,
} from "@votetrace/shared";
import { useLocale } from "@/lib/locale-context";
import { Check, ChevronDown, Globe } from "lucide-react";

const COMPACT_CODE: Record<SupportedLocale, string> = {
  en: "EN",
  ha: "HA",
  yo: "YO",
  ig: "IG",
  pcm: "PCM",
};

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${compact ? "" : "w-full"}`}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select interface language (current: ${LOCALE_DISPLAY_NAMES[locale]})`}
        className={`inline-flex items-center justify-between gap-1 rounded-full border border-vt-frame bg-white font-mono text-xs font-bold uppercase tracking-[1.2px] text-vt-white transition-colors hover:border-vt-green focus:border-vt-green focus:outline-none ${
          compact ? "h-10 px-3" : "h-11 w-full px-4"
        }`}
      >
        <span className="inline-flex items-center gap-1">
          <Globe className="h-4 w-4 shrink-0 text-vt-green" aria-hidden="true" />
          <span>
            {compact ? COMPACT_CODE[locale] : LOCALE_DISPLAY_NAMES[locale]}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-vt-secondary transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Available languages"
          className={`absolute z-50 mt-2 rounded-tile border border-vt-frame bg-white p-1.5 shadow-xl ${
            compact ? "right-0 w-48" : "left-0 w-full"
          }`}
        >
          {SUPPORTED_LOCALES.map((code) => {
            const active = code === locale;
            return (
              <li key={code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    setLocale(code);
                    setOpen(false);
                  }}
                  className={`flex min-h-[40px] w-full items-center justify-between rounded-ledger px-3 py-2 text-left font-sans text-sm font-medium transition-colors ${
                    active
                      ? "bg-vt-mint-tint text-vt-green font-semibold"
                      : "text-vt-white hover:bg-vt-slate"
                  }`}
                >
                  <span>{LOCALE_DISPLAY_NAMES[code]}</span>
                  {active && (
                    <Check className="h-4 w-4 shrink-0 text-vt-green" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
