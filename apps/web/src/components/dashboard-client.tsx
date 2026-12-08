"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Election } from "@votetrace/shared";
import { tf } from "@votetrace/shared";
import type {
  LgaBreakdownResult,
  NationalOverviewResult,
  StateBreakdownResult,
} from "@/lib/results-repo";
import { StatusPill } from "@/components/status-pill";
import { useLocale } from "@/lib/locale-context";
import { ArrowRight, ChevronRight, Map as MapIcon } from "lucide-react";

interface DashboardClientProps {
  initialOverview: NationalOverviewResult;
  elections: Election[];
  initialStateId?: number;
}

export function DashboardClient({
  initialOverview,
  elections,
  initialStateId,
}: DashboardClientProps) {
  const { t } = useLocale();
  const [overview, setOverview] =
    useState<NationalOverviewResult>(initialOverview);
  const [selectedElectionId, setSelectedElectionId] = useState<string>(
    initialOverview.electionId ?? ""
  );
  const [loadingOverview, setLoadingOverview] = useState(false);

  const [selectedStateId, setSelectedStateId] = useState<number | null>(
    initialStateId ?? null
  );
  const [stateDetail, setStateDetail] = useState<StateBreakdownResult | null>(
    null
  );
  const [loadingState, setLoadingState] = useState(false);

  const [selectedLgaId, setSelectedLgaId] = useState<number | null>(null);
  const [lgaDetail, setLgaDetail] = useState<LgaBreakdownResult | null>(null);
  const [loadingLga, setLoadingLga] = useState(false);

  async function handleElectionChange(nextElectionId: string) {
    setSelectedElectionId(nextElectionId);
    setLoadingOverview(true);
    try {
      const qs = nextElectionId ? `?election_id=${encodeURIComponent(nextElectionId)}` : "";
      const res = await fetch(`/api/v1/results${qs}`);
      if (res.ok) {
        const json = await res.json();
        if (json?.data) setOverview(json.data);
      }
    } finally {
      setLoadingOverview(false);
    }
  }

  useEffect(() => {
    if (!selectedStateId) {
      setStateDetail(null);
      setSelectedLgaId(null);
      setLgaDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingState(true);
    const qs = selectedElectionId
      ? `?election_id=${encodeURIComponent(selectedElectionId)}`
      : "";
    fetch(`/api/v1/results/state/${selectedStateId}${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json?.data) setStateDetail(json.data);
      })
      .finally(() => {
        if (!cancelled) setLoadingState(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedStateId, selectedElectionId]);

  useEffect(() => {
    if (!selectedLgaId) {
      setLgaDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingLga(true);
    const qs = selectedElectionId
      ? `?election_id=${encodeURIComponent(selectedElectionId)}`
      : "";
    fetch(`/api/v1/results/lga/${selectedLgaId}${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json?.data) setLgaDetail(json.data);
      })
      .finally(() => {
        if (!cancelled) setLoadingLga(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLgaId, selectedElectionId]);

  return (
    <div className="space-y-8">
      {/* Filter Bar + Map Link */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-feature border border-vt-frame bg-vt-panel p-4 sm:p-5">
        <div className="min-w-0 w-full sm:min-w-[240px] sm:flex-1">
          <label
            htmlFor="dash-election"
            className="vt-mono-label mb-1.5 block text-vt-secondary"
          >
            {t.dashboardFilterLabel}
          </label>
          <select
            id="dash-election"
            value={selectedElectionId}
            onChange={(e) => handleElectionChange(e.target.value)}
            className="vt-input w-full"
          >
            <option value="">{t.dashboardAllElections}</option>
            {elections.map((e) => (
              <option key={e.id} value={e.id}>
                [{e.category}] {e.title}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/map"
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-vt-green px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[1.4px] text-white transition hover:bg-vt-rail sm:w-auto"
        >
          <MapIcon className="h-4 w-4" />
          <span>{t.dashboardOpenMap}</span>
        </Link>
      </div>

      {/* National KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <div className="rounded-tile border border-vt-frame bg-white p-5 shadow-sm">
          <p className="vt-mono-label text-vt-secondary">{t.dashboardKpiPus}</p>
          <p className="mt-2 font-display text-4xl text-vt-white tabular-nums">
            {overview.totalPollingUnits.toLocaleString()}
          </p>
          <p className="mt-1 font-mono text-[11px] text-vt-muted">
            {t.dashboardKpiPusSub}
          </p>
        </div>
        <div className="rounded-tile border border-vt-green bg-vt-canvas p-5">
          <p className="vt-mono-label text-vt-green">{t.dashboardKpiCoverage}</p>
          <p className="mt-2 font-display text-4xl text-vt-green tabular-nums">
            {overview.reportingPollingUnits.toLocaleString()}
          </p>
          <p className="mt-1 font-mono text-[11px] text-vt-muted tabular-nums">
            {overview.coveragePct}% · {tf(t.dashboardKpiCoverageSub, { count: overview.reportingPollingUnits.toLocaleString() })}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <p className="vt-mono-label text-vt-green">{t.dashboardKpiCorroborated}</p>
          <p className="mt-2 font-display text-4xl text-vt-white tabular-nums">
            {overview.corroboratedPollingUnits.toLocaleString()}
          </p>
          <p className="mt-1 font-mono text-[11px] text-vt-secondary">
            {t.dashboardKpiCorroboratedSub}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <p className="vt-mono-label text-vt-amber">{t.dashboardKpiPending}</p>
          <p className="mt-2 font-display text-4xl text-vt-white tabular-nums">
            {overview.underVerificationPollingUnits.toLocaleString()}
          </p>
          <p className="mt-1 font-mono text-[11px] text-vt-secondary">
            {t.dashboardKpiPendingSub}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <p className="vt-mono-label text-vt-orange">{t.dashboardKpiConflict}</p>
          <p className="mt-2 font-display text-4xl text-vt-white tabular-nums">
            {overview.conflictingPollingUnits.toLocaleString()}
          </p>
          <p className="mt-1 font-mono text-[11px] text-vt-secondary">
            {t.dashboardKpiConflictSub}
          </p>
        </div>
      </div>

      {/* Hierarchy Drill-Down Drawer (State -> LGA -> Ward -> PU) */}
      {selectedStateId && (
        <section className="rounded-feature border border-vt-green bg-vt-canvas p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-vt-frame pb-4">
            <div>
              <span className="vt-mono-label text-vt-green">
                {t.dashboardDrillHierarchy} · NIGERIA /{" "}
                {stateDetail?.state.name.toUpperCase() ?? t.commonLoading}
                {lgaDetail ? ` / ${lgaDetail.lga.name.toUpperCase()}` : ""}
              </span>
              <h2 className="mt-1 font-sans text-2xl font-bold text-vt-white">
                {stateDetail?.state.name ?? t.commonLoading}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedStateId(null)}
              className="rounded-full border border-vt-frame px-4 py-1.5 font-mono text-xs uppercase text-vt-muted hover:border-vt-white hover:text-vt-white"
            >
              {t.dashboardDrillReset}
            </button>
          </div>

          {loadingState ? (
            <p className="py-6 font-mono text-xs text-vt-secondary">
              Loading LGA breakdown from live database...
            </p>
          ) : stateDetail ? (
            <div className="mt-5 grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="vt-mono-label mb-3 text-vt-secondary">
                  {tf(t.dashboardDrillLgasTitle, { count: stateDetail.lgas.length })}
                </p>
                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {stateDetail.lgas.map((l) => (
                    <button
                      key={l.lgaId}
                      type="button"
                      onClick={() => setSelectedLgaId(l.lgaId)}
                      className={`flex w-full items-center justify-between rounded-ledger border px-3.5 py-2.5 text-left transition ${
                        selectedLgaId === l.lgaId
                          ? "border-vt-green bg-vt-green/10"
                          : "border-vt-frame bg-vt-slate/40 hover:border-vt-white"
                      }`}
                    >
                      <div>
                        <p className="font-sans text-sm font-bold text-vt-white">
                          {l.name}
                        </p>
                        <p className="font-mono text-[11px] text-vt-secondary tabular-nums">
                          {l.inecCode} · {l.officialWardCount} Wards ·{" "}
                          {l.officialPuCount.toLocaleString()} PUs
                        </p>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                        <span className="text-vt-green">
                          {l.reportingPuCount} reporting
                        </span>
                        <ChevronRight className="h-4 w-4 text-vt-secondary" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                {loadingLga ? (
                  <p className="font-mono text-xs text-vt-secondary">
                    Loading wards &amp; polling units...
                  </p>
                ) : lgaDetail ? (
                  <div className="space-y-4">
                    <div>
                      <p className="vt-mono-label text-vt-green">
                        {lgaDetail.lga.name} · {tf(t.dashboardDrillWardsTitle, { count: lgaDetail.wards.length })}
                      </p>
                      <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                        {lgaDetail.wards.map((w) => (
                          <div
                            key={w.wardId}
                            className="flex items-center justify-between rounded border border-vt-frame px-3 py-1.5 font-mono text-xs"
                          >
                            <span className="text-vt-white">{w.name}</span>
                            <span className="text-vt-secondary tabular-nums">
                              {w.reportingPuCount} PUs · {w.submissionCount} reports
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="vt-mono-label text-vt-green">
                        REPORTING POLLING UNITS ({lgaDetail.reportingPollingUnits.length})
                      </p>
                      {lgaDetail.reportingPollingUnits.length === 0 ? (
                        <p className="mt-2 font-sans text-xs text-vt-muted">
                          No citizen submissions received in this LGA yet.
                        </p>
                      ) : (
                        <div className="mt-2 space-y-2">
                          {lgaDetail.reportingPollingUnits.map((pu) => (
                            <Link
                              key={pu.pollingUnitId}
                              href={`/results/polling-unit/${pu.pollingUnitId}`}
                              className="flex items-center justify-between rounded-ledger border border-vt-green/50 bg-vt-panel px-3 py-2 text-xs hover:border-vt-green"
                            >
                              <div>
                                <p className="font-mono font-bold text-vt-green">
                                  PU {pu.puCode}
                                </p>
                                <p className="font-sans text-vt-white">
                                  {pu.name} ({pu.wardName})
                                </p>
                              </div>
                              <span className="font-mono text-vt-white tabular-nums">
                                {pu.submissionCount} reports
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-tile border border-vt-frame bg-vt-slate/30 p-4">
                    <p className="vt-mono-label text-vt-secondary">
                      CITIZEN-REPORTED PARTY TOTALS (NOT OFFICIAL INEC RESULT)
                    </p>
                    {stateDetail.citizenReportedPartyTotals.length === 0 ? (
                      <p className="mt-2 font-sans text-xs text-vt-muted">
                        No structured citizen party votes recorded in{" "}
                        {stateDetail.state.name} yet. Select an LGA on the left to
                        inspect its wards.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-1.5 font-mono text-xs">
                        {stateDetail.citizenReportedPartyTotals.map((p) => (
                          <li
                            key={p.partyId}
                            className="flex justify-between border-b border-vt-frame pb-1"
                          >
                            <span className="font-bold text-vt-white">
                              {p.acronym}
                            </span>
                            <span className="text-vt-green tabular-nums">
                              {p.totalVotes.toLocaleString()} votes ({p.submissionCount} reports)
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </section>
      )}

      {/* 37 States Coverage Ledger + Live Evidence Stream */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-feature border border-vt-frame bg-white p-4 shadow-sm sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="vt-mono-label text-vt-green">
              {t.dashboardStateTableTitle}
            </h2>
            {loadingOverview && (
              <span className="font-mono text-[11px] text-vt-amber">
                {t.commonUpdating}
              </span>
            )}
          </div>
          <div className="mt-4 max-h-[540px] overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[520px] text-left font-mono text-xs">
              <thead className="sticky top-0 bg-vt-canvas text-vt-secondary">
                <tr className="border-b border-vt-frame">
                  <th className="py-2 pr-2">{t.dashboardColState}</th>
                  <th className="py-2 pr-2 text-right">{t.dashboardColTotalPus}</th>
                  <th className="py-2 pr-2 text-right">{t.dashboardColReporting}</th>
                  <th className="py-2 text-right">{t.dashboardColStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vt-slate/60">
                {overview.states.map((st) => (
                  <tr
                    key={st.stateId}
                    onClick={() => setSelectedStateId(st.stateId)}
                    className="cursor-pointer transition hover:bg-vt-slate/50"
                  >
                    <td className="py-2.5 pr-2 font-sans font-bold text-vt-white">
                      {st.name}
                    </td>
                    <td className="py-2.5 pr-2 text-right text-vt-muted tabular-nums">
                      {st.officialPuCount.toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-2 text-right text-vt-green tabular-nums">
                      {st.reportingPuCount.toLocaleString()} ({st.submissionCount})
                    </td>
                    <td className="py-2.5 text-right">
                      <StatusPill variant={st.dominantState} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Evidence Stream (Strictly Real Confirmed Submissions) */}
        <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:col-span-5">
          <h2 className="vt-mono-label text-vt-green">
            {t.dashboardEvidenceStreamTitle} ({overview.recentEvidence.length})
          </h2>
          {overview.recentEvidence.length === 0 ? (
            <div className="mt-4 rounded-tile border border-dashed border-vt-frame p-6 text-center">
              <p className="font-sans text-sm text-vt-muted">
                {t.dashboardNoEvidence}
              </p>
              <Link
                href="/submit"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-vt-green px-4 py-2 font-mono text-xs font-bold uppercase text-white"
              >
                <span>{t.dashboardSubmitFirst}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {overview.recentEvidence.map((item) => (
                <li
                  key={item.submissionId}
                  className="rounded-tile border border-vt-frame bg-vt-slate/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/submissions/${item.publicShareSlug}`}
                      className="font-mono text-xs font-bold text-vt-green hover:underline"
                    >
                      {item.evidenceReferenceNo}
                    </Link>
                    <span className="font-mono text-[10px] uppercase text-vt-secondary">
                      {item.method.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-sm font-bold text-vt-white">
                    {item.pollingUnitName}
                  </p>
                  <p className="font-mono text-[11px] text-vt-muted">
                    PU {item.pollingUnitCode} · {item.stateName}
                    {item.lgaName ? ` · ${item.lgaName}` : ""}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-vt-secondary tabular-nums">
                      {new Date(item.serverReceivedAt).toISOString().slice(0, 16).replace("T", " ")} UTC
                    </span>
                    <Link
                      href={`/results/polling-unit/${item.pollingUnitId}`}
                      className="text-vt-white underline hover:text-vt-green"
                    >
                      {t.dashboardOpenDossier}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
