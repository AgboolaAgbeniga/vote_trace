"use client";

import Link from "next/link";
import { tf, type CivicUiStrings } from "@votetrace/shared";
import { useLocale } from "@/lib/locale-context";

interface TranslatedHeaderLink {
  href: string;
  labelKey: keyof CivicUiStrings;
  variant?: "outline" | "secondary" | "primary";
}

interface TranslatedPageHeaderProps {
  eyebrowKey: keyof CivicUiStrings;
  titleKey: keyof CivicUiStrings;
  descriptionKey?: keyof CivicUiStrings;
  descriptionVars?: Record<string, string | number>;
  titleSuffix?: string;
  links?: TranslatedHeaderLink[];
  children?: React.ReactNode;
}

export function TranslatedPageHeader({
  eyebrowKey,
  titleKey,
  descriptionKey,
  descriptionVars,
  titleSuffix,
  links,
  children,
}: TranslatedPageHeaderProps) {
  const { t } = useLocale();
  const rawDesc = descriptionKey ? t[descriptionKey] : "";
  const formattedDesc =
    descriptionKey && descriptionVars ? tf(rawDesc, descriptionVars) : rawDesc;

  return (
    <div className="mb-8 border-b border-vt-frame pb-6">
      <span className="vt-mono-label text-vt-green">{t[eyebrowKey]}</span>
      <h1 className="mt-2 font-display text-[34px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[50px] lg:text-[64px]">
        {t[titleKey]}
        {titleSuffix ? ` ${titleSuffix}` : ""}
      </h1>
      {descriptionKey && (
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          {formattedDesc}
        </p>
      )}
      {links && links.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.variant === "primary"
                  ? "vt-btn-primary"
                  : item.variant === "secondary"
                  ? "vt-btn-secondary"
                  : "vt-btn-outline"
              }
            >
              {t[item.labelKey]}
            </Link>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
