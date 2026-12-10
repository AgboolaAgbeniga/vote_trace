"use client";

import { useState } from "react";
import type { HydratedPollingUnit } from "@votetrace/shared";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  MessageCircle,
  Share2,
} from "lucide-react";

interface AdoptedPuBadgeCardProps {
  pollingUnit: HydratedPollingUnit;
  isPublicLanding?: boolean;
  showJustAdoptedBanner?: boolean;
}

export function AdoptedPuBadgeCard({
  pollingUnit,
  isPublicLanding = false,
  showJustAdoptedBanner = false,
}: AdoptedPuBadgeCardProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const encodedCode = encodeURIComponent(pollingUnit.puCode);
  const publicBadgeUrl = `https://votetrace.ng/adopt/${encodedCode}`;
  const badgeImagePath = `/adopt/${encodedCode}/opengraph-image`;

  const xShareText = [
    `I just adopted my polling unit (${pollingUnit.puCode} | ${pollingUnit.lgaName}, ${pollingUnit.stateName}) on VoteTrace Nigeria ahead of the 2027 elections.`,
    "",
    "Takes 2 minutes, works on 2G, zero party bias, strictly open-source.",
    "Which State or LGA are you adopting? Find yours here:",
  ].join("\n");

  const xIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    xShareText
  )}&url=${encodeURIComponent(publicBadgeUrl)}`;

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `I just adopted Polling Unit ${pollingUnit.puCode} (${pollingUnit.name}, ${pollingUnit.stateName}) for Nigeria's 2027 General Elections on VoteTrace Nigeria. Check and adopt your polling unit in 2 minutes: ${publicBadgeUrl}`
  )}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(publicBadgeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  async function handleDownloadPng() {
    setDownloading(true);
    try {
      const res = await fetch(badgeImagePath);
      if (!res.ok) throw new Error("Failed to render badge PNG");
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = `votetrace-adopted-${pollingUnit.puCode}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(badgeImagePath, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="rounded-feature border border-vt-frame bg-white p-5 shadow-sm sm:p-7 space-y-5">
      {showJustAdoptedBanner && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-ledger border border-vt-green bg-vt-mint-tint/60 p-3.5 font-sans text-xs text-vt-white"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
          <span>
            <strong>Polling Unit Adopted!</strong> Share your zero-PII 2027 Citizen Pledge badge
            below on X, WhatsApp Status, or Reddit to invite fellow voters to adopt their polling
            units too.
          </span>
        </div>
      )}

      {/* Archival Editorial Visual Badge Preview */}
      <div className="overflow-hidden rounded-tile border-2 border-[#111827] bg-[#FAFAF8] text-[#111827]">
        {/* Top 3-Band Nigerian Flag Hairline */}
        <div className="grid h-1.5 grid-cols-3">
          <div className="bg-[#008751]" />
          <div className="border-b border-[#E5E7EB] bg-white" />
          <div className="bg-[#008751]" />
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {/* Masthead */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111827] pb-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-sans text-base font-bold tracking-tight text-[#111827]">
                VoteTrace Nigeria
              </span>
              <span className="text-[#D1D5DB]">|</span>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[1.3px] text-[#006B3F]">
                2027 Citizen Pledge
              </span>
            </div>
            <span className="rounded-sm bg-[#008751] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[1.4px] text-white">
              Zero Reporter PII
            </span>
          </div>

          {/* Serif Headline */}
          <div>
            <h3 className="font-serif text-2xl font-bold leading-tight text-[#111827] sm:text-3xl">
              {isPublicLanding
                ? "Adopted Polling Unit for Nigeria 2027"
                : "I Adopted My Polling Unit for 2027."}
            </h3>
            <p className="mt-1 font-sans text-sm text-[#374151]">
              Committed to peaceful voting &amp; verifiable Form EC8A documentation with SHA-256
              proofs.
            </p>
          </div>

          {/* Structured Ink Box */}
          <div className="rounded-sm border border-[#111827] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-sm border border-[#008751] bg-[#F0F7F3] px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-[1.4px] text-[#006B3F] tabular-nums">
                PU {pollingUnit.puCode}
              </span>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[1.2px] text-[#4B5563]">
                Jan 16 &amp; Feb 6, 2027
              </span>
            </div>
            <p className="mt-2.5 font-sans text-lg font-bold text-[#111827] sm:text-xl">
              {pollingUnit.name}
            </p>
            <p className="mt-1 font-mono text-xs font-semibold uppercase tracking-[1px] text-[#006B3F]">
              {pollingUnit.wardName} Ward &middot; {pollingUnit.lgaName} LGA &middot;{" "}
              {pollingUnit.stateName} State
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D1D5DB] pt-3 font-mono text-[11px] font-bold uppercase tracking-[1px] text-[#4B5563]">
            <span>Independent of INEC &middot; Strictly Non-Partisan</span>
            <span className="text-[#006B3F]">votetrace.ng/adopt/{pollingUnit.puCode}</span>
          </div>
        </div>
      </div>

      {/* Share & Download Controls */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="vt-btn-primary inline-flex items-center gap-2 text-xs disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          <span>{downloading ? "PREPARING PNG..." : "DOWNLOAD BADGE PNG"}</span>
        </button>

        <a
          href={xIntentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="vt-btn-secondary inline-flex items-center gap-2 text-xs"
        >
          <Share2 className="h-4 w-4" />
          <span>SHARE ON X</span>
        </a>

        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="vt-btn-outline inline-flex items-center gap-2 text-xs"
        >
          <MessageCircle className="h-4 w-4" />
          <span>SHARE ON WHATSAPP</span>
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          className="vt-btn-secondary inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.3px]"
        >
          {copied ? (
            <Check className="h-4 w-4 text-vt-green" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span>{copied ? "LINK COPIED" : "COPY SHARE LINK"}</span>
        </button>
      </div>
    </section>
  );
}
