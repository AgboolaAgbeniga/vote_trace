"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

interface ActiveAnnouncement {
  id: string;
  title: string;
  message: string;
  severity: "INFO" | "SUCCESS" | "WARNING";
  ctaLabel: string | null;
  ctaHref: string | null;
}

export function SiteAnnouncementBanner() {
  const [banner, setBanner] = useState<ActiveAnnouncement | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/announcements")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (cancelled) return;
        const first: ActiveAnnouncement | undefined = j?.data?.[0];
        if (!first) return;
        try {
          if (sessionStorage.getItem(`vt_banner_dismissed_${first.id}`) === "1") {
            return;
          }
        } catch {
          // ignore storage errors
        }
        setBanner(first);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!banner || dismissed) return null;

  const tone =
    banner.severity === "WARNING"
      ? "border-amber-400 bg-amber-50 text-amber-950"
      : banner.severity === "SUCCESS"
      ? "border-vt-green bg-emerald-50 text-emerald-950"
      : "border-vt-frame bg-vt-slate text-vt-white";

  const Icon =
    banner.severity === "WARNING"
      ? AlertTriangle
      : banner.severity === "SUCCESS"
      ? CheckCircle2
      : Info;

  function handleDismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem(`vt_banner_dismissed_${banner!.id}`, "1");
    } catch {
      // ignore
    }
  }

  return (
    <div
      role="region"
      aria-label="Civic announcement"
      className={`border-b px-4 py-2.5 text-xs print:hidden ${tone}`}
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 sm:px-2 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <Icon className="h-4 w-4 shrink-0" />
          <strong className="font-mono uppercase tracking-[1.1px]">
            {banner.title}:
          </strong>
          <span className="font-sans">{banner.message}</span>
          {banner.ctaLabel && banner.ctaHref && (
            <Link
              href={banner.ctaHref}
              className="font-mono font-bold uppercase underline"
            >
              {banner.ctaLabel}
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          className="rounded p-1 hover:bg-black/5"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
