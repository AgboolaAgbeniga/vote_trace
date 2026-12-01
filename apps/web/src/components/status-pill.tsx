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
    classes: "bg-vt-slate text-vt-muted border border-vt-secondary",
    Icon: Circle,
  },
  SUBMISSION_RECEIVED: {
    label: "SUBMISSION RECEIVED",
    classes: "bg-vt-white text-vt-black",
    Icon: Circle,
  },
  UNDER_VERIFICATION: {
    label: "UNDER VERIFICATION",
    classes: "bg-vt-amber text-vt-black",
    Icon: Clock,
  },
  CORROBORATED_EVIDENCE: {
    label: "CORROBORATED EVIDENCE",
    classes: "bg-vt-green text-vt-black",
    Icon: CheckSquare,
  },
  CONFLICTING_SUBMISSIONS: {
    label: "CONFLICTING / IN REVIEW",
    classes: "bg-vt-orange text-vt-black",
    Icon: GitFork,
  },
  FLAG_GREEN: {
    label: "OFFICIAL REGISTER",
    classes: "bg-vt-flag text-vt-white",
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
