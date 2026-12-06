"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DB_COMPARISON_LEVELS,
  DB_DISCREPANCY_CATEGORIES,
  DB_DISCREPANCY_REVIEW_STATUSES,
  formatSignedDelta,
} from "@votetrace/shared";
import type { HydratedDiscrepancyItem } from "@/lib/reconciliation-repo";
import { AlertTriangle, ArrowUpRight, Filter, Scale } from "lucide-react";

interface FilterOption {
  id: string;
  label: string;
}

const STATUS_BADGE_CLASSES: Record<string, string> = {
  OPEN_FOR_REVIEW: "bg-vt-amber text-vt-black",
  UNDER_INVESTIGATION: "bg-vt-orange text-vt-black",
  EXPLAINED: "bg-vt-green text-vt-black",
  ESCALATED: "bg-vt-white text-vt-black",
  CLOSED: "bg-vt-slate text-vt-white border border-vt-frame",
};

export function DiscrepanciesClient({
  initialItems,
  states,
  elections,
}: {
  initialItems: HydratedDiscrepancyItem[];
  states: FilterOption[];
  elections: FilterOption[];
}) {
  const [items, setItems] = useState<HydratedDiscrepancyItem[]>(initialItems);
  const [electionId, setElectionId] = useState("");
  const [stateId, setStateId] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);

  async function applyFilters(next: {
    electionId?: string;
    stateId?: string;
    level?: string;
    status?: string;
    category?: string;
  }) {
    const eId = next.electionId ?? electionId;
    const sId = next.stateId ?? stateId;
    const lv = next.level ?? level;
    const st = next.status ?? status;
    const cat = next.category ?? category;

    const params = new URLSearchParams();
    if (eId) params.set("election_id", eId);
    if (sId) params.set("state_id", sId);
    if (lv) params.set("level", lv);
    if (st) params.set("status", st);
    if (cat) params.set("category", cat);

    setLoading(true);
    try {
      const res = await fetch(`/api/v1/discrepancies?${params.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as { data?: HydratedDiscrepancyItem[] };
        setItems(json.data ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  const openCount = items.filter(
    (i) =>
      i.humanReviewStatus === "OPEN_FOR_REVIEW" ||
      i.humanReviewStatus === "UNDER_INVESTIGATION"
  ).length;
  const escalatedCount = items.filter(
    (i) => i.humanReviewStatus === "ESCALATED"
  ).length;
  const explainedCount = items.filter(
    (i) =>
      i.humanReviewStatus === "EXPLAINED" || i.humanReviewStatus === "CLOSED"
  ).length;

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <span className="vt-mono-label text-vt-secondary">
            TOTAL LOGGED RECORDS
          </span>
          <p className="mt-2 font-display text-4xl text-vt-white tabular-nums">
            {items.length}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <span className="vt-mono-label text-vt-amber">
            OPEN / IN REVIEW
          </span>
          <p className="mt-2 font-display text-4xl text-vt-white tabular-nums">
            {openCount}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <span className="vt-mono-label text-vt-orange">ESCALATED</span>
          <p className="mt-2 font-display text-4xl text-vt-white tabular-nums">
            {escalatedCount}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <span className="vt-mono-label text-vt-green">
            EXPLAINED / CLOSED
          </span>
          <p className="mt-2 font-display text-4xl text-vt-white tabular-nums">
            {explainedCount}
          </p>
        </div>
      </div>

      {/* Filters */}
      <section className="rounded-feature border border-vt-frame bg-vt-canvas p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="h-4 w-4 text-vt-green" />
          <span className="vt-mono-label text-vt-green">
            FILTER DISCREPANCY LEDGER
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <select
            aria-label="Filter by election"
            value={electionId}
            onChange={(e) => {
              setElectionId(e.target.value);
              applyFilters({ electionId: e.target.value });
            }}
            className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
          >
            <option value="">ALL ELECTIONS</option>
            {elections.map((el) => (
              <option key={el.id} value={el.id}>
                {el.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by state"
            value={stateId}
            onChange={(e) => {
              setStateId(e.target.value);
              applyFilters({ stateId: e.target.value });
            }}
            className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
          >
            <option value="">ALL 36 STATES + FCT</option>
            {states.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by comparison level"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              applyFilters({ level: e.target.value });
            }}
            className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
          >
            <option value="">ALL TIERS</option>
            {DB_COMPARISON_LEVELS.map((lv) => (
              <option key={lv} value={lv}>
                {lv.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by review status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              applyFilters({ status: e.target.value });
            }}
            className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
          >
            <option value="">ALL REVIEW STATUSES</option>
            {DB_DISCREPANCY_REVIEW_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by discrepancy category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              applyFilters({ category: e.target.value });
            }}
            className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
          >
            <option value="">ALL CATEGORIES</option>
            {DB_DISCREPANCY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Results List */}
      {loading ? (
        <div className="rounded-feature border border-vt-frame bg-vt-canvas p-10 text-center font-mono text-xs uppercase tracking-[1.4px] text-vt-secondary">
          QUERYING LIVE DISCREPANCY LEDGER...
        </div>
      ) : items.length === 0 ? (
        <section className="rounded-feature border border-vt-white bg-vt-canvas p-8 text-center">
          <Scale className="mx-auto h-8 w-8 text-vt-green" />
          <h2 className="mt-4 font-display text-3xl uppercase text-vt-white">
            NO DISCREPANCIES RECORDED YET
          </h2>
          <p className="mx-auto mt-3 max-w-2xl font-sans text-sm leading-relaxed text-vt-muted">
            VoteTrace Nigeria never seeds synthetic or placeholder discrepancy
            records. Discrepancy entries appear automatically once official INEC
            Form EC8A through EC8E publications are ingested and compared
            deterministically against corroborated citizen evidence or lower-tier
            official sheets.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard" className="vt-btn-primary">
              OPEN LIVE DASHBOARD
            </Link>
            <Link href="/submit" className="vt-btn-outline">
              SUBMIT FORM EC8A EVIDENCE
            </Link>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const locationParts = [
              item.stateName,
              item.lgaName,
              item.wardName,
              item.pollingUnitCode ? `PU ${item.pollingUnitCode}` : null,
            ].filter(Boolean);

            return (
              <article
                key={item.id}
                className="rounded-feature border border-vt-frame bg-vt-canvas p-6 transition hover:border-vt-green"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/discrepancies/${encodeURIComponent(item.discrepancyCode)}`}
                      className="font-mono text-sm font-bold text-vt-green hover:underline"
                    >
                      {item.discrepancyCode}
                    </Link>
                    <span className="rounded-tile border border-vt-frame bg-vt-slate px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[1.4px] text-vt-white">
                      {item.comparisonLevel.replaceAll("_", " ")}
                    </span>
                    <span className="rounded-tile border border-vt-orange/60 bg-vt-slate px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[1.4px] text-vt-orange">
                      {item.discrepancyCategory.replaceAll("_", " ")}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-tile px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[1.5px] ${
                      STATUS_BADGE_CLASSES[item.humanReviewStatus] ??
                      "bg-vt-slate text-vt-white"
                    }`}
                  >
                    <AlertTriangle className="h-3 w-3" />
                    <span>{item.humanReviewStatus.replaceAll("_", " ")}</span>
                  </span>
                </div>

                <p className="mt-2 font-mono text-xs uppercase tracking-[1.2px] text-vt-secondary">
                  {item.electionTitle} |{" "}
                  {locationParts.length > 0 ? locationParts.join(" / ") : "NATIONAL"}
                </p>

                <p className="mt-3 font-sans text-sm leading-relaxed text-vt-white">
                  {item.factualSummary}
                </p>

                {item.partyDifferences.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.partyDifferences.slice(0, 6).map((pd) => (
                      <span
                        key={pd.partyId}
                        className="rounded border border-vt-frame bg-vt-slate/60 px-2.5 py-1 font-mono text-xs text-vt-white tabular-nums"
                      >
                        {pd.acronym}:{" "}
                        <strong className="text-vt-amber">
                          {formatSignedDelta(pd.delta)}
                        </strong>
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-vt-frame pt-4">
                  <span className="font-mono text-[11px] text-vt-secondary tabular-nums">
                    DETECTED: {new Date(item.detectedAt).toISOString()} | MAX PARTY
                    DELTA: {item.maxAbsolutePartyDelta}
                  </span>

                  <div className="flex flex-wrap gap-3">
                    {item.pollingUnitId && (
                      <Link
                        href={`/results/polling-unit/${encodeURIComponent(
                          item.pollingUnitId
                        )}?election_id=${encodeURIComponent(item.electionId)}`}
                        className="font-mono text-xs uppercase tracking-[1.3px] text-vt-secondary hover:text-vt-white"
                      >
                        OPEN PU DOSSIER
                      </Link>
                    )}
                    <Link
                      href={`/discrepancies/${encodeURIComponent(item.discrepancyCode)}`}
                      className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-[1.3px] text-vt-green hover:underline"
                    >
                      <span>INSPECT DOSSIER</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
