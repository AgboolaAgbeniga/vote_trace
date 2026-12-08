import {
  AlertTriangle,
  CheckSquare,
  Circle,
  Clock,
  GitFork,
} from "lucide-react";

export type CivicStatusVariant =
  | "NO_SUBMISSIONS"
  | "SUBMISSION_RECEIVED"
  | "UNDER_VERIFICATION"
  | "CORROBORATED_EVIDENCE"
  | "CONFLICTING_SUBMISSIONS"
  | "FLAG_GREEN";

const STATUS_CONFIG: Record<
  CivicStatusVariant,
  {
    label: string;
    classes: string;
    Icon: typeof Circle;
  }
> = {
  NO_SUBMISSIONS: {
    label: "NO SUBMISSIONS",
    classes: "bg-vt-slate text-vt-secondary border border-vt-frame",
    Icon: Circle,
  },
  SUBMISSION_RECEIVED: {
    label: "SUBMISSION RECEIVED",
    classes: "bg-[#111827] text-white border border-[#111827]",
    Icon: Circle,
  },
  UNDER_VERIFICATION: {
    label: "UNDER VERIFICATION",
    classes: "bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]",
    Icon: Clock,
  },
  CORROBORATED_EVIDENCE: {
    label: "CORROBORATED EVIDENCE",
    classes: "bg-[#008751] text-white border border-[#008751]",
    Icon: CheckSquare,
  },
  CONFLICTING_SUBMISSIONS: {
    label: "CONFLICTING / IN REVIEW",
    classes: "bg-[#FFEDD5] text-[#9A3412] border border-[#EA580C]",
    Icon: GitFork,
  },
  FLAG_GREEN: {
    label: "OFFICIAL REGISTER",
    classes: "bg-vt-flag text-white border border-vt-flag",
    Icon: AlertTriangle,
  },
};

export function StatusPill({
  variant,
  customLabel,
}: {
  variant: CivicStatusVariant;
  customLabel?: string;
}) {
  const cfg = STATUS_CONFIG[variant];
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-tile px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[1.6px] ${cfg.classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{customLabel ?? cfg.label}</span>
    </span>
  );
}
