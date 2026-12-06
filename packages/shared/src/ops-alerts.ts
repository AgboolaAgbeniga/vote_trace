/**
 * VoteTrace Nigeria - Phase 9 Deterministic Election-Day Operational Alert Engine.
 *
 * Pure erasable TypeScript with zero runtime imports (executes identically in
 * Next.js Server, Client, Node 22+ tests, and pilot simulation).
 */

export type OpsSeverity = "NOMINAL" | "ELEVATED" | "CRITICAL";

export type OpsActionType =
  | "INSPECT_DATABASE"
  | "INSPECT_AUDIT_CHAIN"
  | "RUN_SWEEPER"
  | "ANCHOR_CHECKPOINT"
  | "SCALE_REVIEWERS"
  | "REVIEW_DISCREPANCIES";

export interface OpsTelemetrySnapshot {
  dbReachable: boolean;
  dbLatencyMs: number | null;
  auditChainAvailable: boolean;
  auditChainValid: boolean;
  auditVerifiedRows: number;
  submissionsTotal: number;
  submissionsLast15m: number;
  submissionsLast1h: number;
  submissionsLast24h: number;
  stuckConfirmedCount: number;
  derivativePendingCount: number;
  derivativeFailedCount: number;
  documentsRestrictedOrTakenDown: number;
  transcribePendingCount: number;
  transcribeClaimedCount: number;
  adjudicatePendingCount: number;
  adjudicatePriority1Count: number;
  expiredClaimsCount: number;
  discrepanciesOpenCount: number;
  discrepanciesEscalatedCount: number;
  activeLegalHoldsCount: number;
  latestCheckpointCode: string | null;
  latestCheckpointAgeMinutes: number | null;
}

export interface OpsAlertItem {
  code: string;
  severity: Exclude<OpsSeverity, "NOMINAL">;
  title: string;
  detail: string;
  recommendedAction: OpsActionType;
}

export interface OpsEvaluationResult {
  overallSeverity: OpsSeverity;
  summaryText: string;
  alerts: OpsAlertItem[];
  checkedAt: string;
}

export function evaluateOperationalHealth(
  snapshot: OpsTelemetrySnapshot
): OpsEvaluationResult {
  const alerts: OpsAlertItem[] = [];

  if (!snapshot.dbReachable) {
    alerts.push({
      code: "DB_UNREACHABLE",
      severity: "CRITICAL",
      title: "Primary PostgreSQL database is unreachable",
      detail:
        "Live telemetry probe could not reach Supabase PostgreSQL. Citizens should remain in offline IndexedDB outbox mode until connectivity is restored.",
      recommendedAction: "INSPECT_DATABASE",
    });
  }

  if (snapshot.auditChainAvailable && !snapshot.auditChainValid) {
    alerts.push({
      code: "AUDIT_CHAIN_BROKEN",
      severity: "CRITICAL",
      title: "Append-only audit hash chain reported an integrity mismatch",
      detail:
        "verify_audit_events_chain() returned is_valid = false. Escalate immediately to lead security auditor and freeze external checkpoint anchoring until investigated.",
      recommendedAction: "INSPECT_AUDIT_CHAIN",
    });
  }

  if (snapshot.stuckConfirmedCount > 0) {
    alerts.push({
      code: "STUCK_SUBMISSIONS",
      severity: snapshot.stuckConfirmedCount >= 25 ? "CRITICAL" : "ELEVATED",
      title: `${snapshot.stuckConfirmedCount} confirmed photo submission(s) awaiting post-confirm processing (>5m)`,
      detail:
        "Confirmed photo/combined reports have not transitioned to transcription or verification within 5 minutes. Run the recovery sweeper immediately.",
      recommendedAction: "RUN_SWEEPER",
    });
  }

  if (snapshot.derivativeFailedCount > 0) {
    alerts.push({
      code: "DERIVATIVE_FAILURES",
      severity: snapshot.derivativeFailedCount >= 20 ? "CRITICAL" : "ELEVATED",
      title: `${snapshot.derivativeFailedCount} document derivative re-encoding failure(s)`,
      detail:
        "Original WORM files remain intact, but EXIF-stripped WebP previews failed to generate for one or more uploads.",
      recommendedAction: "RUN_SWEEPER",
    });
  }

  if (snapshot.expiredClaimsCount > 0) {
    alerts.push({
      code: "EXPIRED_REVIEWER_CLAIMS",
      severity: "ELEVATED",
      title: `${snapshot.expiredClaimsCount} reviewer claim lock(s) have expired`,
      detail:
        "Claimed transcription or adjudication tasks exceeded the 15-minute lease and should be released back to the pending queue.",
      recommendedAction: "RUN_SWEEPER",
    });
  }

  if (snapshot.adjudicatePriority1Count >= 10) {
    alerts.push({
      code: "PRIORITY1_ADJUDICATION_BACKLOG",
      severity:
        snapshot.adjudicatePriority1Count >= 50 ? "CRITICAL" : "ELEVATED",
      title: `${snapshot.adjudicatePriority1Count} Priority-1 adjudication task(s) pending`,
      detail:
        "High-priority conflicts, over-voting flags, or cross-PU duplicate alerts require additional independent CSO reviewers.",
      recommendedAction: "SCALE_REVIEWERS",
    });
  }

  if (
    snapshot.latestCheckpointAgeMinutes !== null &&
    snapshot.latestCheckpointAgeMinutes > 90 &&
    snapshot.auditVerifiedRows > 0
  ) {
    alerts.push({
      code: "STALE_MERKLE_CHECKPOINT",
      severity: "ELEVATED",
      title: `Latest Merkle checkpoint is ${snapshot.latestCheckpointAgeMinutes} minutes old`,
      detail:
        "Hourly RFC 6962 Merkle root anchoring has exceeded the 90-minute freshness window.",
      recommendedAction: "ANCHOR_CHECKPOINT",
    });
  }

  if (snapshot.discrepanciesEscalatedCount > 0) {
    alerts.push({
      code: "ESCALATED_DISCREPANCIES_ACTIVE",
      severity: "ELEVATED",
      title: `${snapshot.discrepanciesEscalatedCount} escalated discrepancy report(s) active`,
      detail:
        "Discrepancies marked ESCALATED require auditor follow-up and evidence bundle verification.",
      recommendedAction: "REVIEW_DISCREPANCIES",
    });
  }

  const hasCritical = alerts.some((a) => a.severity === "CRITICAL");
  const overallSeverity: OpsSeverity = hasCritical
    ? "CRITICAL"
    : alerts.length > 0
    ? "ELEVATED"
    : "NOMINAL";

  const summaryText =
    overallSeverity === "NOMINAL"
      ? "All electoral ingestion, verification queues, and cryptographic integrity checks are operating within nominal parameters."
      : overallSeverity === "CRITICAL"
      ? `CRITICAL operational incident detected (${alerts.length} active alert${
          alerts.length === 1 ? "" : "s"
        }). Immediate command-centre action required.`
      : `Elevated operational attention recommended (${alerts.length} active alert${
          alerts.length === 1 ? "" : "s"
        }).`;

  return {
    overallSeverity,
    summaryText,
    alerts,
    checkedAt: new Date().toISOString(),
  };
}
