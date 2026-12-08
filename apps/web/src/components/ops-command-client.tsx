"use client";

import { useState } from "react";
import Link from "next/link";
import type { CommandCentrePayload } from "@/lib/ops-repo";
import { useLocale } from "@/lib/locale-context";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  Wrench,
} from "lucide-react";

export function OpsCommandClient({
  initialTelemetry,
  actorRole,
}: {
  initialTelemetry: CommandCentrePayload;
  actorRole: string;
}) {
  const { t } = useLocale();
  const [telemetry, setTelemetry] =
    useState<CommandCentrePayload>(initialTelemetry);
  const [refreshing, setRefreshing] = useState(false);
  const [sweeping, setSweeping] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  async function refreshTelemetry() {
    setRefreshing(true);
    setActionErr(null);
    try {
      const res = await fetch("/api/v1/ops/health");
      const json = (await res.json().catch(() => ({}))) as {
        data?: CommandCentrePayload;
        error?: string;
      };
      if (!res.ok || !json.data) {
        setActionErr(json.error ?? "Failed to refresh telemetry.");
      } else {
        setTelemetry(json.data);
      }
    } finally {
      setRefreshing(false);
    }
  }

  async function runSweeper() {
    setSweeping(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await fetch("/api/v1/ops/sweep", { method: "POST" });
      const json = (await res.json().catch(() => ({}))) as {
        data?: {
          verification?: { releasedClaims: number; processedSubmissions: number };
          maintenance?: {
            staleDraftsPurged: number;
            privateLocationsPurged: number;
            checkpointAnchored: boolean;
            checkpointCode: string | null;
          };
        };
        error?: string;
      };
      if (!res.ok) {
        setActionErr(json.error ?? "Sweeper execution failed.");
      } else {
        const v = json.data?.verification;
        const m = json.data?.maintenance;
        setActionMsg(
          `Sweeper finished: released ${v?.releasedClaims ?? 0} claims, processed ${
            v?.processedSubmissions ?? 0
          } stuck submissions, purged ${m?.staleDraftsPurged ?? 0} drafts & ${
            m?.privateLocationsPurged ?? 0
          } expired GPS rows${
            m?.checkpointAnchored && m.checkpointCode
              ? `, anchored ${m.checkpointCode}`
              : ""
          }.`
        );
        await refreshTelemetry();
      }
    } finally {
      setSweeping(false);
    }
  }

  const { snapshot, evaluation, mode } = telemetry;
  const severityClasses =
    evaluation.overallSeverity === "CRITICAL"
      ? "border-vt-orange bg-vt-canvas text-vt-orange"
      : evaluation.overallSeverity === "ELEVATED"
      ? "border-vt-amber bg-vt-canvas text-vt-amber"
      : "border-vt-green bg-vt-canvas text-vt-green";

  return (
    <div className="space-y-6">
      {/* Overall Command Status Banner */}
      <section className={`rounded-feature border p-6 ${severityClasses}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {evaluation.overallSeverity === "NOMINAL" ? (
              <CheckCircle2 className="h-7 w-7 shrink-0" />
            ) : evaluation.overallSeverity === "CRITICAL" ? (
              <ShieldAlert className="h-7 w-7 shrink-0" />
            ) : (
              <AlertTriangle className="h-7 w-7 shrink-0" />
            )}
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[1.5px]">
                SYSTEM STATUS: {evaluation.overallSeverity} | ROLE: {actorRole} |
                MODE: {mode}
              </p>
              <p className="mt-1 font-sans text-sm text-vt-white">
                {evaluation.summaryText}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={refreshing}
              onClick={refreshTelemetry}
              className="vt-btn-secondary inline-flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "REFRESHING..." : "REFRESH"}</span>
            </button>
            <button
              type="button"
              disabled={sweeping}
              onClick={runSweeper}
              className="vt-btn-primary inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Wrench className="h-4 w-4" />
              <span>
                {sweeping ? t.commonLoading : t.opsRunSweeperBtn}
              </span>
            </button>
          </div>
        </div>

        {actionErr && (
          <p className="mt-4 rounded-tile border border-vt-orange bg-vt-slate px-3 py-2 font-mono text-xs text-vt-orange">
            {actionErr}
          </p>
        )}
        {actionMsg && (
          <p className="mt-4 rounded-tile border border-vt-green bg-vt-slate px-3 py-2 font-mono text-xs text-vt-green">
            {actionMsg}
          </p>
        )}
      </section>

      {/* Active Incident Alerts */}
      {evaluation.alerts.length > 0 && (
        <section className="rounded-feature border border-vt-amber/70 bg-vt-canvas p-6">
          <span className="vt-mono-label text-vt-amber">
            {t.opsAlertsHeading} ({evaluation.alerts.length})
          </span>
          <div className="mt-4 space-y-3">
            {evaluation.alerts.map((al) => (
              <div
                key={al.code}
                className="rounded-tile border border-vt-frame bg-vt-slate/40 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="font-bold text-vt-white">{al.title}</span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      al.severity === "CRITICAL"
                        ? "bg-vt-orange text-vt-black"
                        : "bg-vt-amber text-vt-black"
                    }`}
                  >
                    {al.severity} | {al.recommendedAction}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-xs text-vt-muted">
                  {al.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Telemetry Grids */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* 1. Ingestion & Throughput */}
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              UPLOAD THROUGHPUT &amp; DB
            </h2>
          </div>
          <dl className="mt-4 space-y-2.5 font-mono text-xs tabular-nums">
            <div className="flex justify-between">
              <dt className="text-vt-secondary">DB LATENCY</dt>
              <dd className="text-vt-white">
                {snapshot.dbLatencyMs !== null
                  ? `${snapshot.dbLatencyMs} ms`
                  : "UNREACHABLE"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">TOTAL SUBMISSIONS</dt>
              <dd className="font-bold text-vt-white">
                {snapshot.submissionsTotal.toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">LAST 15M / 1H / 24H</dt>
              <dd className="text-vt-green">
                {snapshot.submissionsLast15m} / {snapshot.submissionsLast1h} /{" "}
                {snapshot.submissionsLast24h}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">STUCK (&gt;5M)</dt>
              <dd
                className={
                  snapshot.stuckConfirmedCount > 0
                    ? "font-bold text-vt-amber"
                    : "text-vt-white"
                }
              >
                {snapshot.stuckConfirmedCount}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">DERIVATIVES PENDING / FAILED</dt>
              <dd className="text-vt-white">
                {snapshot.derivativePendingCount} /{" "}
                <span
                  className={
                    snapshot.derivativeFailedCount > 0
                      ? "font-bold text-vt-orange"
                      : ""
                  }
                >
                  {snapshot.derivativeFailedCount}
                </span>
              </dd>
            </div>
          </dl>
        </section>

        {/* 2. Reviewer Queue Depth */}
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <h2 className="vt-mono-label text-vt-green">
            VERIFICATION QUEUE DEPTH
          </h2>
          <dl className="mt-4 space-y-2.5 font-mono text-xs tabular-nums">
            <div className="flex justify-between">
              <dt className="text-vt-secondary">TRANSCRIBE PENDING</dt>
              <dd className="text-vt-white">{snapshot.transcribePendingCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">TRANSCRIBE CLAIMED</dt>
              <dd className="text-vt-white">{snapshot.transcribeClaimedCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">ADJUDICATE PENDING</dt>
              <dd className="text-vt-white">{snapshot.adjudicatePendingCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">PRIORITY-1 ALERTS</dt>
              <dd
                className={
                  snapshot.adjudicatePriority1Count > 0
                    ? "font-bold text-vt-amber"
                    : "text-vt-white"
                }
              >
                {snapshot.adjudicatePriority1Count}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">EXPIRED CLAIM LOCKS</dt>
              <dd className="text-vt-white">{snapshot.expiredClaimsCount}</dd>
            </div>
          </dl>
          <div className="mt-4 border-t border-vt-frame pt-3">
            <Link
              href="/review"
              className="font-mono text-xs font-bold text-vt-green hover:underline"
            >
              OPEN INDEPENDENT REVIEW PORTAL -&gt;
            </Link>
          </div>
        </section>

        {/* 3. Integrity, Discrepancies & Legal Holds */}
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <h2 className="vt-mono-label text-vt-green">
            INTEGRITY &amp; GOVERNANCE
          </h2>
          <dl className="mt-4 space-y-2.5 font-mono text-xs tabular-nums">
            <div className="flex justify-between">
              <dt className="text-vt-secondary">AUDIT CHAIN</dt>
              <dd
                className={
                  !snapshot.auditChainAvailable
                    ? "text-vt-amber"
                    : snapshot.auditChainValid
                    ? "font-bold text-vt-green"
                    : "font-bold text-vt-orange"
                }
              >
                {!snapshot.auditChainAvailable
                  ? "PENDING 0007"
                  : snapshot.auditChainValid
                  ? `VALID (${snapshot.auditVerifiedRows})`
                  : "MISMATCH"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">LATEST CHECKPOINT</dt>
              <dd className="text-vt-white">
                {snapshot.latestCheckpointCode ?? "NONE"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">OPEN / ESCALATED DISC.</dt>
              <dd className="text-vt-white">
                {snapshot.discrepanciesOpenCount} /{" "}
                <span className="text-vt-amber">
                  {snapshot.discrepanciesEscalatedCount}
                </span>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">ACTIVE LEGAL HOLDS</dt>
              <dd className="text-vt-white">{snapshot.activeLegalHoldsCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-vt-secondary">RESTRICTED / TAKEN DOWN</dt>
              <dd className="text-vt-white">
                {snapshot.documentsRestrictedOrTakenDown}
              </dd>
            </div>
          </dl>
          <div className="mt-4 border-t border-vt-frame pt-3">
            <Link
              href="/integrity"
              className="font-mono text-xs font-bold text-vt-green hover:underline"
            >
              OPEN INTEGRITY &amp; LEGAL HOLDS -&gt;
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
