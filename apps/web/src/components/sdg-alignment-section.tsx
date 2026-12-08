"use client";

import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Globe2,
  Handshake,
  Scale,
  Users,
} from "lucide-react";
import { useLocale } from "@/lib/locale-context";

export interface SdgAlignmentSectionProps {
  compact?: boolean;
}

export function SdgAlignmentSection({
  compact = false,
}: SdgAlignmentSectionProps) {
  const { t } = useLocale();

  const secondaryGoals = [
    {
      code: t.sdg10Code,
      badge: t.sdg10Badge,
      title: t.sdg10Title,
      desc: t.sdg10Desc,
      accentBg: "bg-[#DD1367]",
      Icon: Globe2,
    },
    {
      code: t.sdg17Code,
      badge: t.sdg17Badge,
      title: t.sdg17Title,
      desc: t.sdg17Desc,
      accentBg: "bg-[#19486A]",
      Icon: Handshake,
    },
    {
      code: t.sdg9Code,
      badge: t.sdg9Badge,
      title: t.sdg9Title,
      desc: t.sdg9Desc,
      accentBg: "bg-[#FD6925]",
      Icon: Cpu,
    },
    {
      code: t.sdg5Code,
      badge: t.sdg5Badge,
      title: t.sdg5Title,
      desc: t.sdg5Desc,
      accentBg: "bg-[#FF3A21]",
      Icon: Users,
    },
  ];

  return (
    <section
      id="sdg-alignment"
      className={
        compact
          ? "rounded-feature border border-vt-frame bg-white p-6 sm:p-8 shadow-sm"
          : "border-b border-vt-frame bg-vt-slate/30"
      }
    >
      <div
        className={
          compact
            ? ""
            : "mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-12 lg:py-20"
        }
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <span className="vt-mono-label text-vt-green">{t.sdgEyebrow}</span>
            <h2 className="mt-2 font-sans text-3xl font-bold text-vt-white sm:text-[34px]">
              {t.sdgTitle}
            </h2>
            <p className="mt-3 font-sans text-[15px] leading-relaxed text-vt-secondary">
              {t.sdgDesc}
            </p>
          </div>
          <Link
            href="/contact"
            className="vt-btn-primary inline-flex shrink-0 items-center gap-2 self-start md:self-auto"
          >
            <span>{t.sdgPartnerCta}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Primary Anchor: SDG 16 */}
        <div className="mt-8 rounded-feature border-2 border-[#00689D]/30 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-ledger bg-[#00689D] px-3 py-1 font-mono text-xs font-bold uppercase tracking-[1.4px] text-white">
              <Scale className="h-3.5 w-3.5" />
              {t.sdg16Code}
            </span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-[#00689D]">
              {t.sdg16Badge}
            </span>
          </div>
          <h3 className="mt-3 font-sans text-2xl font-bold text-vt-white">
            {t.sdg16Title}
          </h3>
          <p className="mt-2 max-w-4xl font-sans text-[15px] leading-relaxed text-vt-muted">
            {t.sdg16Desc}
          </p>
        </div>

        {/* Secondary Aligned Goals */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {secondaryGoals.map(({ code, badge, title, desc, accentBg, Icon }) => (
            <div
              key={code}
              className="rounded-tile border border-vt-frame bg-white p-5 shadow-sm transition-colors duration-150 hover:border-vt-green sm:p-6"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-ledger px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-white ${accentBg}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {code}
                </span>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-secondary">
                  {badge}
                </span>
              </div>
              <h3 className="mt-3 font-sans text-xl font-bold text-vt-white">
                {title}
              </h3>
              <p className="mt-2 font-sans text-sm leading-relaxed text-vt-muted">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
