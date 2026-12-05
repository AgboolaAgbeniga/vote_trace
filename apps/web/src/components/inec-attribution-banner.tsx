import { ExternalLink, ShieldCheck } from "lucide-react";

interface InecAttributionBannerProps {
  datasetLabel: string;
  sourceUrl?: string;
  compact?: boolean;
}

export function InecAttributionBanner({
  datasetLabel,
  sourceUrl = "https://www.inecnigeria.org",
  compact = false,
}: InecAttributionBannerProps) {
  return (
    <div
      className={`rounded-tile border border-vt-flag/60 bg-vt-flag/15 ${
        compact ? "px-4 py-3" : "p-4 sm:p-5"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-green">
              OFFICIAL DATA ATTRIBUTION · INEC NIGERIA
            </p>
            <p className="font-sans text-xs leading-relaxed text-vt-white/90">
              All {datasetLabel} displayed on VoteTrace Nigeria are sourced from
              official public publications of the{" "}
              <strong className="text-vt-white">
                Independent National Electoral Commission (INEC Nigeria)
              </strong>
              . VoteTrace Nigeria is an independent civic transparency platform
              and is not affiliated with or endorsed by INEC.
            </p>
          </div>
        </div>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-vt-green/50 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[1.3px] text-vt-green transition hover:bg-vt-green hover:text-vt-black"
        >
          <span>INECNIGERIA.ORG</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
