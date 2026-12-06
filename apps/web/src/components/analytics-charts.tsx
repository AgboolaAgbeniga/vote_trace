import type { AnalyticsOverviewResult } from "@/lib/analytics-repo";
import { BarChart3, Layers, Scale, ShieldCheck } from "lucide-react";

export function AnalyticsCharts({
  overview,
}: {
  overview: AnalyticsOverviewResult;
}) {
  const maxZonePus = Math.max(
    1,
    ...overview.zoneCoverage.map((z) => z.officialPuCount)
  );
  const maxCatCount = Math.max(
    1,
    ...overview.contestProfile2027.byCategory.map((c) => c.count)
  );
  const maxPartyCount = Math.max(
    1,
    ...overview.contestProfile2027.topParties.map((p) => p.count)
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Geopolitical Zone Coverage */}
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              GEOPOLITICAL ZONE INFRASTRUCTURE & COVERAGE (6 ZONES)
            </h2>
          </div>
          <p className="mt-1 font-sans text-xs text-vt-muted">
            Official INEC polling-unit footprint across all 36 States + FCT
            compared against confirmed citizen reporting.
          </p>

          <div className="mt-5 space-y-3.5">
            {overview.zoneCoverage.map((z) => {
              const widthPct = Math.max(
                4,
                Math.round((z.officialPuCount / maxZonePus) * 100)
              );
              return (
                <div key={z.zone} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 font-mono text-xs tabular-nums">
                    <span className="font-bold text-vt-white">
                      {z.zone} ({z.stateCount} states)
                    </span>
                    <span className="text-vt-secondary">
                      {z.officialPuCount.toLocaleString()} PUs |{" "}
                      <strong className="text-vt-green">
                        {z.reportingPuCount.toLocaleString()} reporting (
                        {z.coveragePct.toFixed(2)}%)
                      </strong>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-vt-slate">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-vt-flag to-vt-green"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Verification State & Submission Method Mix */}
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              VERIFICATION STATUS & REPORTING METHOD MIX
            </h2>
          </div>
          <p className="mt-1 font-sans text-xs text-vt-muted">
            Live non-draft citizen submissions broken down by verification state
            and evidence capture method.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums">
            <div className="rounded-tile border border-vt-frame bg-vt-slate/40 p-3.5">
              <span className="text-vt-secondary">CORROBORATED PUs</span>
              <p className="mt-1 font-display text-3xl text-vt-green">
                {overview.corroboratedPollingUnits.toLocaleString()}
              </p>
            </div>
            <div className="rounded-tile border border-vt-frame bg-vt-slate/40 p-3.5">
              <span className="text-vt-secondary">UNDER VERIFICATION</span>
              <p className="mt-1 font-display text-3xl text-vt-amber">
                {overview.underVerificationPollingUnits.toLocaleString()}
              </p>
            </div>
            <div className="rounded-tile border border-vt-frame bg-vt-slate/40 p-3.5">
              <span className="text-vt-secondary">CONFLICTING PUs</span>
              <p className="mt-1 font-display text-3xl text-vt-orange">
                {overview.conflictingPollingUnits.toLocaleString()}
              </p>
            </div>
            <div className="rounded-tile border border-vt-frame bg-vt-slate/40 p-3.5">
              <span className="text-vt-secondary">TOTAL SUBMISSIONS</span>
              <p className="mt-1 font-display text-3xl text-vt-white">
                {overview.totalSubmissions.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-vt-frame pt-4 font-mono text-xs tabular-nums">
            {overview.methodBreakdown.map((m) => (
              <span
                key={m.method}
                className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-1.5 text-vt-white"
              >
                {m.method.replaceAll("_", " ")}: <strong>{m.count}</strong>
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Live 2027 INEC Contest Participation & Discrepancy Profile */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              LIVE 2027 INEC CANDIDACIES BY CATEGORY (
              {overview.contestProfile2027.totalCandidacies.toLocaleString()})
            </h2>
          </div>
          <p className="mt-1 font-sans text-xs text-vt-muted">
            Verified live candidacies extracted from official 2027 INEC
            publications across {overview.contestProfile2027.registeredPartyCount}{" "}
            registered political parties.
          </p>

          <div className="mt-5 space-y-3">
            {overview.contestProfile2027.byCategory.map((c) => {
              const pct = Math.max(3, Math.round((c.count / maxCatCount) * 100));
              return (
                <div key={c.category} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                    <span className="text-vt-white">{c.label}</span>
                    <span className="font-bold text-vt-green">
                      {c.count.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-vt-slate">
                    <div
                      className="h-full rounded-full bg-vt-green"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              TOP PARTICIPATING PARTIES (2027) & DISCREPANCY LEDGER
            </h2>
          </div>
          <p className="mt-1 font-sans text-xs text-vt-muted">
            Parties ranked by number of official 2027 INEC candidacies fielded
            nationwide (not vote counts).
          </p>

          <div className="mt-4 space-y-2.5">
            {overview.contestProfile2027.topParties.slice(0, 7).map((p) => {
              const pct = Math.max(
                4,
                Math.round((p.count / maxPartyCount) * 100)
              );
              return (
                <div key={p.acronym} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                    <span className="font-bold text-vt-white">{p.acronym}</span>
                    <span className="text-vt-secondary">
                      {p.count.toLocaleString()} candidacies
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-vt-slate">
                    <div
                      className="h-full rounded-full bg-vt-hover"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-vt-frame pt-4 font-mono text-xs">
            <span className="text-vt-secondary">
              DISCREPANCIES BY TIER:{" "}
            </span>
            {overview.discrepancyByLevel.length === 0 ? (
              <span className="text-vt-muted">
                0 logged (awaiting official INEC EC8A-EC8E publications)
              </span>
            ) : (
              <span className="text-vt-amber tabular-nums">
                {overview.discrepancyByLevel
                  .map((d) => `${d.level}: ${d.count}`)
                  .join(" | ")}
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
