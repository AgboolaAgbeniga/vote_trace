import {
  evaluateOperationalHealth,
  type OpsEvaluationResult,
  type OpsTelemetrySnapshot,
} from "@votetrace/shared";
import { securityIntegrityRepo } from "@/lib/security-integrity-repo";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";
import { verificationRepo } from "@/lib/verification-repo";

export function canAccessCommandCentreRole(role: string): boolean {
  return role === "ADMIN" || role === "AUDITOR";
}

export interface CommandCentrePayload {
  mode: "LIVE_SUPABASE" | "LOCAL_FALLBACK";
  snapshot: OpsTelemetrySnapshot;
  evaluation: OpsEvaluationResult;
}

async function safeHeadCount(
  query: PromiseLike<{ count: number | null; error: { message: string } | null }>
): Promise<number> {
  try {
    const { count, error } = await query;
    if (error) return 0;
    return Number(count ?? 0);
  } catch {
    return 0;
  }
}

export const opsRepo = {
  getPublicLiveness() {
    return {
      status: "ok" as const,
      service: "votetrace-web",
      timestamp: new Date().toISOString(),
    };
  },

  async getCommandCentreTelemetry(
    actorRole: string
  ): Promise<CommandCentrePayload> {
    if (!canAccessCommandCentreRole(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }

    if (!isSupabaseServiceRoleConfigured()) {
      const snapshot: OpsTelemetrySnapshot = {
        dbReachable: false,
        dbLatencyMs: null,
        auditChainAvailable: false,
        auditChainValid: true,
        auditVerifiedRows: 0,
        submissionsTotal: 0,
        submissionsLast15m: 0,
        submissionsLast1h: 0,
        submissionsLast24h: 0,
        stuckConfirmedCount: 0,
        derivativePendingCount: 0,
        derivativeFailedCount: 0,
        documentsRestrictedOrTakenDown: 0,
        transcribePendingCount: 0,
        transcribeClaimedCount: 0,
        adjudicatePendingCount: 0,
        adjudicatePriority1Count: 0,
        expiredClaimsCount: 0,
        discrepanciesOpenCount: 0,
        discrepanciesEscalatedCount: 0,
        activeLegalHoldsCount: 0,
        latestCheckpointCode: null,
        latestCheckpointAgeMinutes: null,
      };
      return {
        mode: "LOCAL_FALLBACK",
        snapshot,
        evaluation: evaluateOperationalHealth(snapshot),
      };
    }

    const admin = createSupabaseAdminClient();
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const minus5m = new Date(nowMs - 5 * 60 * 1000).toISOString();
    const minus15m = new Date(nowMs - 15 * 60 * 1000).toISOString();
    const minus1h = new Date(nowMs - 60 * 60 * 1000).toISOString();
    const minus24h = new Date(nowMs - 24 * 60 * 60 * 1000).toISOString();

    const t0 = Date.now();
    const pingRes = await admin
      .from("states")
      .select("id", { count: "exact", head: true });
    const dbLatencyMs = Date.now() - t0;
    const dbReachable = !pingRes.error;

    const [
      submissionsTotal,
      submissionsLast15m,
      submissionsLast1h,
      submissionsLast24h,
      stuckConfirmedCount,
      derivativePendingCount,
      derivativeFailedCount,
      documentsRestrictedOrTakenDown,
      transcribePendingCount,
      transcribeClaimedCount,
      adjudicatePendingCount,
      adjudicatePriority1Count,
      expiredClaimsCount,
      discrepanciesOpenCount,
      discrepanciesEscalatedCount,
      activeLegalHoldsCount,
      chainHealth,
      checkpoints,
    ] = await Promise.all([
      safeHeadCount(
        admin
          .from("result_submissions")
          .select("id", { count: "exact", head: true })
          .neq("status", "DRAFT")
      ),
      safeHeadCount(
        admin
          .from("result_submissions")
          .select("id", { count: "exact", head: true })
          .neq("status", "DRAFT")
          .gte("server_received_at", minus15m)
      ),
      safeHeadCount(
        admin
          .from("result_submissions")
          .select("id", { count: "exact", head: true })
          .neq("status", "DRAFT")
          .gte("server_received_at", minus1h)
      ),
      safeHeadCount(
        admin
          .from("result_submissions")
          .select("id", { count: "exact", head: true })
          .neq("status", "DRAFT")
          .gte("server_received_at", minus24h)
      ),
      safeHeadCount(
        admin
          .from("result_submissions")
          .select("id", { count: "exact", head: true })
          .eq("status", "CONFIRMED_RECEIVED")
          .neq("method", "MANUAL_ONLY")
          .lt("server_received_at", minus5m)
      ),
      safeHeadCount(
        admin
          .from("result_documents")
          .select("id", { count: "exact", head: true })
          .eq("derivative_status", "PENDING")
      ),
      safeHeadCount(
        admin
          .from("result_documents")
          .select("id", { count: "exact", head: true })
          .eq("derivative_status", "FAILED")
      ),
      safeHeadCount(
        admin
          .from("result_documents")
          .select("id", { count: "exact", head: true })
          .neq("public_access_state", "PUBLIC")
      ),
      safeHeadCount(
        admin
          .from("reviewer_assignments")
          .select("id", { count: "exact", head: true })
          .eq("task_type", "TRANSCRIBE")
          .eq("status", "PENDING")
      ),
      safeHeadCount(
        admin
          .from("reviewer_assignments")
          .select("id", { count: "exact", head: true })
          .eq("task_type", "TRANSCRIBE")
          .eq("status", "CLAIMED")
      ),
      safeHeadCount(
        admin
          .from("reviewer_assignments")
          .select("id", { count: "exact", head: true })
          .eq("task_type", "ADJUDICATE")
          .eq("status", "PENDING")
      ),
      safeHeadCount(
        admin
          .from("reviewer_assignments")
          .select("id", { count: "exact", head: true })
          .eq("task_type", "ADJUDICATE")
          .eq("status", "PENDING")
          .eq("priority", 1)
      ),
      safeHeadCount(
        admin
          .from("reviewer_assignments")
          .select("id", { count: "exact", head: true })
          .eq("status", "CLAIMED")
          .lt("claim_expires_at", nowIso)
      ),
      safeHeadCount(
        admin
          .from("discrepancy_reports")
          .select("id", { count: "exact", head: true })
          .in("human_review_status", ["OPEN_FOR_REVIEW", "UNDER_INVESTIGATION"])
      ),
      safeHeadCount(
        admin
          .from("discrepancy_reports")
          .select("id", { count: "exact", head: true })
          .eq("human_review_status", "ESCALATED")
      ),
      safeHeadCount(
        admin
          .from("legal_holds")
          .select("id", { count: "exact", head: true })
          .is("released_at", null)
      ),
      securityIntegrityRepo.verifyAuditChainStatus(),
      securityIntegrityRepo.listCheckpoints(1),
    ]);

    const latestCheckpoint = checkpoints[0] ?? null;
    const latestCheckpointAgeMinutes = latestCheckpoint
      ? Math.max(
          0,
          Math.round(
            (nowMs - new Date(latestCheckpoint.createdAt).getTime()) / 60000
          )
        )
      : null;

    const snapshot: OpsTelemetrySnapshot = {
      dbReachable,
      dbLatencyMs,
      auditChainAvailable: chainHealth.available,
      auditChainValid: chainHealth.isValid,
      auditVerifiedRows: chainHealth.verifiedRows,
      submissionsTotal,
      submissionsLast15m,
      submissionsLast1h,
      submissionsLast24h,
      stuckConfirmedCount,
      derivativePendingCount,
      derivativeFailedCount,
      documentsRestrictedOrTakenDown,
      transcribePendingCount,
      transcribeClaimedCount,
      adjudicatePendingCount,
      adjudicatePriority1Count,
      expiredClaimsCount,
      discrepanciesOpenCount,
      discrepanciesEscalatedCount,
      activeLegalHoldsCount,
      latestCheckpointCode: latestCheckpoint?.checkpointCode ?? null,
      latestCheckpointAgeMinutes,
    };

    return {
      mode: "LIVE_SUPABASE",
      snapshot,
      evaluation: evaluateOperationalHealth(snapshot),
    };
  },

  async triggerManualSweep(actorUserId: string, actorRole: string) {
    if (!canAccessCommandCentreRole(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }

    const [verification, maintenance] = await Promise.all([
      verificationRepo.runSweeper(),
      securityIntegrityRepo.runScheduledMaintenance(),
    ]);

    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      await admin.from("audit_events").insert({
        actor_user_id: actorUserId,
        actor_type: actorRole,
        entity_table: "integrity_checkpoints",
        entity_id: actorUserId,
        action: "OPS_MANUAL_SWEEP_TRIGGERED",
        new_state: { verification, maintenance },
        event_hash: "0".repeat(64),
      });
    }

    return { verification, maintenance };
  },
};
