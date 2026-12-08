"use client";

import { useState } from "react";

const KNOWN_INEC_PARTY_ACRONYMS = new Set([
  "A",
  "AA",
  "AAC",
  "ADC",
  "ADP",
  "APC",
  "APGA",
  "APM",
  "APP",
  "BP",
  "DLA",
  "LP",
  "NDC",
  "NDP",
  "NNPP",
  "NRM",
  "PDP",
  "PRP",
  "SDP",
  "YP",
  "YPP",
  "ZLP",
]);

const SIZE_CLASSES = {
  sm: "h-8 w-8 p-0.5 text-[10px]",
  md: "h-11 w-11 p-1 text-xs",
  lg: "h-14 w-14 p-1.5 text-sm",
} as const;

export function getOfficialPartyLogoUrl(
  acronym: string,
  explicitLogoUrl?: string | null
): string | null {
  if (explicitLogoUrl && explicitLogoUrl.trim()) {
    return explicitLogoUrl.trim();
  }
  const clean = acronym.trim().toUpperCase();
  if (KNOWN_INEC_PARTY_ACRONYMS.has(clean)) {
    return `/parties/${clean.toLowerCase()}.webp`;
  }
  return null;
}

export function PartyLogoBadge({
  acronym,
  name,
  logoUrl,
  size = "md",
}: {
  acronym: string;
  name?: string;
  logoUrl?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);
  const src = getOfficialPartyLogoUrl(acronym, logoUrl);
  const sizeClass = SIZE_CLASSES[size];

  if (!src || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-nested border border-vt-frame bg-vt-slate font-mono font-bold uppercase tracking-[1.2px] text-vt-white ${sizeClass}`}
        aria-label={name ? `${name} (${acronym})` : acronym}
      >
        {acronym}
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-nested border border-vt-frame bg-white ${sizeClass}`}
    >
      <img
        src={src}
        alt={name ? `${name} (${acronym}) official INEC logo` : `${acronym} official INEC logo`}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
