"use client";

import type { CivicUiStrings } from "@votetrace/shared";
import { useLocale } from "@/lib/locale-context";

interface TranslatedPageHeaderProps {
  eyebrowKey: keyof CivicUiStrings;
  titleKey: keyof CivicUiStrings;
  descriptionKey?: keyof CivicUiStrings;
  titleSuffix?: string;
  children?: React.ReactNode;
}

export function TranslatedPageHeader({
  eyebrowKey,
  titleKey,
  descriptionKey,
  titleSuffix,
  children,
}: TranslatedPageHeaderProps) {
  const { t } = useLocale();
  return (
    <div className="mb-8 border-b border-vt-frame pb-6">
      <span className="vt-mono-label text-vt-green">{t[eyebrowKey]}</span>
      <h1 className="mt-2 font-display text-[34px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[50px] lg:text-[64px]">
        {t[titleKey]}
        {titleSuffix ? ` ${titleSuffix}` : ""}
      </h1>
      {descriptionKey && (
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          {t[descriptionKey]}
        </p>
      )}
      {children}
    </div>
  );
}
