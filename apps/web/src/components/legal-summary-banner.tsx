"use client";

import { useLocale } from "@/lib/locale-context";
import { ShieldCheck } from "lucide-react";

export function LegalSummaryBanner({ kind }: { kind: "privacy" | "terms" }) {
  const { t } = useLocale();
  const isPrivacy = kind === "privacy";

  return (
    <div className="space-y-6">
      <div className="border-b border-vt-frame pb-6">
        <span className="vt-mono-label text-vt-green">
          {isPrivacy ? t.privacyEyebrow : t.termsEyebrow}
        </span>
        <h1 className="mt-2 font-display text-[36px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[52px] lg:text-[60px]">
          {isPrivacy ? t.privacyTitle : t.termsTitle}
        </h1>
        <p className="mt-3 font-mono text-xs uppercase tracking-[1.4px] text-vt-secondary">
          EFFECTIVE DATE: DECEMBER 8, 2026 | PLATFORM: VOTETRACE NIGERIA (HTTPS://VOTETRACE.NG)
        </p>
      </div>

      <section className="rounded-tile border-2 border-vt-green bg-vt-mint-tint p-5">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-green">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>{isPrivacy ? t.privacySummaryTitle : t.termsSummaryTitle}</span>
        </div>
        <p className="mt-2 font-sans text-base leading-relaxed text-vt-white">
          {isPrivacy ? t.privacySummaryBody : t.termsSummaryBody}
        </p>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[1.2px] text-vt-secondary">
          {t.legalEnglishNotice}
        </p>
      </section>
    </div>
  );
}
