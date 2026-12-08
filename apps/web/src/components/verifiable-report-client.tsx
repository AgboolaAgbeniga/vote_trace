"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  Printer,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { verifyReportSnapshot } from "@votetrace/shared";
import type { VerifiableReportDetail } from "@/lib/governance-repo";

export function VerifiableReportClient({
  report,
}: {
  report: VerifiableReportDetail;
}) {
  const [verified, setVerified] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const payload = report.snapshotPayload as {
    generatedAt?: string;
    disclaimer?: string;
    merkleAnchor?: {
      checkpointCode: string;
      merkleRoot: string;
      rfc3161Status: string;
      externalAnchorStatus: string;
      createdAt: string;
    } | null;
    nationalSummary?: {
      totalPollingUnits: number;
      reportingPollingUnits: number;
      coveragePct: number;
      totalSubmissions: number;
      corroboratedPollingUnits: number;
      underVerificationPollingUnits: number;
      conflictingPollingUnits: number;
    };
    stateCoverage?: Array<{
      stateId: number;
      name: string;
      officialPuCount: number;
      reportingPuCount: number;
      coveragePct: number;
      corroboratedPuCount: number;
      conflictingPuCount: number;
    }>;
    discrepanciesSummary?: {
      totalListed: number;
      items: Array<{
        discrepancyCode: string;
        comparisonLevel: string;
        category: string;
        humanReviewStatus: string;
        stateName: string | null;
        pollingUnitCode: string | null;
        maxPartyDelta: number;
      }>;
    };
  };

  function handleVerifyClientSide() {
    const ok = verifyReportSnapshot(report.snapshotPayload, report.snapshotSha256);
    setVerified(ok);
  }

  function handleDownloadJson() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            reportCode: report.reportCode,
            title: report.title,
            organizationName: report.organizationName,
            snapshotSha256: report.snapshotSha256,
            checkpointCode: report.checkpointCode,
            snapshotPayload: report.snapshotPayload,
          },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.reportCode}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCopyLink() {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <article className="space-y-6 rounded-feature border border-vt-frame bg-white p-6 sm:p-8 print:border-0 print:p-0">
      {/* Action Bar (Hidden on Print) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-vt-frame pb-4 print:hidden">
        <span className="vt-mono-label text-vt-green">
          CRYPTOGRAPHICALLY SEALED BRIEFING | {report.reportCode}
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleVerifyClientSide}
            className="vt-btn-primary inline-flex items-center gap-1.5 text-xs"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            VERIFY SHA-256 IN BROWSER
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="vt-btn-outline inline-flex items-center gap-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="vt-btn-outline inline-flex items-center gap-1.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5" />
            PRINT / PDF
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="vt-btn-outline inline-flex items-center gap-1.5 text-xs"
          >
            <Copy className="h-3.5 w-3.5" />
            {copied ? "COPIED" : "SHARE LINK"}
          </button>
        </div>
      </div>

      {verified !== null && (
        <div
          className={`flex items-center gap-2 rounded-ledger border px-4 py-3 text-sm ${
            verified
              ? "border-vt-green bg-emerald-50 text-emerald-950"
              : "border-red-400 bg-red-50 text-red-900"
          }`}
        >
          {verified ? (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              SHA-256 payload digest verified locally in your browser. Zero
              modifications detected since sealing.
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 shrink-0" />
              SHA-256 mismatch detected! Payload does not match sealed digest.
            </>
          )}
        </div>
      )}

      {/* Briefing Letterhead */}
      <header className="space-y-2 border-b border-vt-frame pb-5">
        <p className="font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-green">
          VoteTrace Nigeria | {report.organizationName}
        </p>
        <h1 className="font-display text-3xl uppercase text-vt-white sm:text-4xl">
          {report.title}
        </h1>
        <p className="font-mono text-xs text-vt-secondary">
          Scope: {report.scopeLabel} | Sealed:{" "}
          {payload.generatedAt ?? report.createdAt} | Visibility:{" "}
          {report.visibility}
        </p>
      </header>

      {/* Mandatory Non-Partisan Disclaimer */}
      <div className="rounded-ledger border border-vt-frame bg-vt-slate/50 p-4 text-xs leading-relaxed text-vt-white">
        {payload.disclaimer}
      </div>

      {/* National Telemetry Summary */}
      {payload.nationalSummary && (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-ledger border border-vt-frame p-4">
            <p className="vt-mono-label text-vt-secondary">Polling Units</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-vt-white">
              {payload.nationalSummary.totalPollingUnits.toLocaleString()}
            </p>
          </div>
          <div className="rounded-ledger border border-vt-frame p-4">
            <p className="vt-mono-label text-vt-secondary">Reporting Coverage</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-vt-green">
              {payload.nationalSummary.coveragePct}%
            </p>
            <p className="text-xs text-vt-muted">
              {payload.nationalSummary.reportingPollingUnits.toLocaleString()} PUs
            </p>
          </div>
          <div className="rounded-ledger border border-vt-frame p-4">
            <p className="vt-mono-label text-vt-secondary">Corroborated</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-vt-white">
              {payload.nationalSummary.corroboratedPollingUnits.toLocaleString()}
            </p>
          </div>
          <div className="rounded-ledger border border-vt-frame p-4">
            <p className="vt-mono-label text-vt-secondary">Conflicting PUs</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-amber-700">
              {payload.nationalSummary.conflictingPollingUnits.toLocaleString()}
            </p>
          </div>
        </section>
      )}

      {/* State Coverage Table */}
      {payload.stateCoverage && payload.stateCoverage.length > 0 && (
        <section className="space-y-3">
          <h2 className="vt-mono-label text-vt-green">
            State-by-State Coverage Breakdown
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-vt-frame font-mono uppercase text-vt-secondary">
                  <th className="py-2 pr-3">State</th>
                  <th className="py-2 pr-3">Total PUs</th>
                  <th className="py-2 pr-3">Reporting</th>
                  <th className="py-2 pr-3">Corroborated</th>
                  <th className="py-2">Conflicts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vt-frame/60 tabular-nums">
                {payload.stateCoverage.map((s) => (
                  <tr key={s.stateId}>
                    <td className="py-2 pr-3 font-medium text-vt-white">{s.name}</td>
                    <td className="py-2 pr-3">{s.officialPuCount.toLocaleString()}</td>
                    <td className="py-2 pr-3">
                      {s.reportingPuCount.toLocaleString()} ({s.coveragePct}%)
                    </td>
                    <td className="py-2 pr-3 text-vt-green font-semibold">
                      {s.corroboratedPuCount.toLocaleString()}
                    </td>
                    <td className="py-2 text-amber-700 font-semibold">
                      {s.conflictingPuCount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Discrepancy Ledger Snapshot */}
      {payload.discrepanciesSummary &&
        payload.discrepanciesSummary.items.length > 0 && (
          <section className="space-y-3">
            <h2 className="vt-mono-label text-vt-green">
              Discrepancy Ledger Snapshot ({payload.discrepanciesSummary.totalListed})
            </h2>
            <div className="space-y-2">
              {payload.discrepanciesSummary.items.slice(0, 25).map((d) => (
                <div
                  key={d.discrepancyCode}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-ledger border border-vt-frame px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-vt-white">
                      {d.discrepancyCode}
                    </span>{" "}
                    <span className="text-vt-muted">
                      ({d.comparisonLevel} | {d.stateName ?? "National"}{" "}
                      {d.pollingUnitCode ?? ""})
                    </span>
                  </div>
                  <span className="font-mono text-[11px] uppercase text-vt-secondary">
                    {d.category} | {d.humanReviewStatus}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

      {/* Cryptographic Proof Footer */}
      <footer className="rounded-ledger border border-vt-frame bg-vt-slate/40 p-4 font-mono text-[11px] space-y-1.5 text-vt-secondary">
        <p className="font-bold uppercase text-vt-white">
          Cryptographic Integrity &amp; Evidence Act s.84 Seal
        </p>
        <p className="break-all">
          Snapshot SHA-256: <span className="text-vt-white">{report.snapshotSha256}</span>
        </p>
        <p className="break-all">
          Merkle Checkpoint:{" "}
          <span className="text-vt-white">
            {payload.merkleAnchor
              ? `${payload.merkleAnchor.checkpointCode} (Root: ${payload.merkleAnchor.merkleRoot} | RFC 3161: ${payload.merkleAnchor.rfc3161Status} | Off-Account: ${payload.merkleAnchor.externalAnchorStatus})`
              : report.checkpointCode ?? "Pending next hourly anchor"}
          </span>
        </p>
      </footer>
    </article>
  );
}
