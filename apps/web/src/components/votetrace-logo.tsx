import { useId } from "react";

interface VoteTraceLogoProps {
  variant?: "mark" | "horizontal" | "stacked";
  size?: "sm" | "md" | "lg";
  className?: string;
  showBadge?: boolean;
}

const MARK_SIZE = {
  sm: 28,
  md: 34,
  lg: 48,
} as const;

/**
 * VoteTrace Nigeria Index Fingerprint Emblem.
 * Fuses the Nigerian voter's inked index finger with a SHA-256 cryptographic
 * ridge trace in the official Nigerian green-and-white editorial palette.
 */
export function VoteTraceMark({
  size = 34,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const gradId = useId().replace(/:/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={`vt-fp-grad-${gradId}`}
          x1="8"
          y1="8"
          x2="56"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9CF5C8" />
          <stop offset="45%" stopColor="#2ED47A" />
          <stop offset="100%" stopColor="#008751" />
        </linearGradient>
      </defs>

      {/* Rounded Editorial Badge */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="#131313"
        stroke={`url(#vt-fp-grad-${gradId})`}
        strokeWidth="2.4"
      />

      {/* Outer Index Fingerprint Ridge Arch */}
      <path
        d="M16 33C16 21.5 23.2 13 32 13C40.8 13 48 21.5 48 33C48 40.5 46.5 46.2 44.2 50"
        stroke={`url(#vt-fp-grad-${gradId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M17.2 42.5C16.4 39.6 16 36.4 16 33"
        stroke="#2ED47A"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Second Concentric Ridge */}
      <path
        d="M21.5 48.5C20.2 44.2 20.5 38.4 20.8 33C21.2 24.4 25.8 18.5 32 18.5C38.2 18.5 42.8 24.4 42.8 33C42.8 39.2 41.2 44.8 38.4 49.5"
        stroke={`url(#vt-fp-grad-${gradId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Third Concentric Ridge */}
      <path
        d="M26.8 50.5C25.6 46 25.5 39.6 25.8 33.4C26.1 27.6 28.6 24 32 24C35.4 24 37.8 27.6 37.8 33.4C37.8 37.5 37 41.5 35.2 45.2"
        stroke="#9CF5C8"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Core Index Whorl + Cryptographic Trace Stem */}
      <path
        d="M32 29.5C30.4 29.5 30 31.2 30 33.8C30 39.2 30.6 44.8 32.5 50.8"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Verification Node Dot */}
      <circle cx="44" cy="48.5" r="3" fill="#2ED47A" />
    </svg>
  );
}

export function VoteTraceLogo({
  variant = "horizontal",
  size = "md",
  className = "",
  showBadge = true,
}: VoteTraceLogoProps) {
  const iconPx = MARK_SIZE[size];

  if (variant === "mark") {
    return <VoteTraceMark size={iconPx} className={className} />;
  }

  if (variant === "stacked") {
    return (
      <span className={`inline-flex flex-col items-center gap-2 ${className}`}>
        <VoteTraceMark size={MARK_SIZE.lg} />
        <span className="font-sans text-xl font-bold tracking-tight text-vt-white">
          VOTETRACE
        </span>
        {showBadge && (
          <span className="rounded-ledger border border-vt-flag bg-vt-flag px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[1.5px] text-vt-white">
            NG · 2027
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <VoteTraceMark size={iconPx} className="shrink-0" />
      <span className="flex items-baseline gap-2">
        <span className="font-sans text-xl font-bold tracking-tight text-vt-white group-hover:text-vt-hover">
          VOTETRACE
        </span>
        {showBadge && (
          <span className="rounded-ledger border border-vt-flag bg-vt-flag px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[1.5px] text-vt-white">
            NG · 2027
          </span>
        )}
      </span>
    </span>
  );
}
