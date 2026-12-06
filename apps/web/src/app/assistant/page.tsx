import { analyticsRepo } from "@/lib/analytics-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { AnalyticsCharts } from "@/components/analytics-charts";
import { AssistantClient } from "@/components/assistant-client";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Grounded Election Assistant & Analytics | VoteTrace Nigeria",
  description:
    "Deterministic SQL-grounded civic query assistant and geopolitical coverage analytics with mandatory citations and winner-projection refusal.",
};

export default async function AssistantPage() {
  const [overview, states, elections] = await Promise.all([
    analyticsRepo.getAnalyticsOverview(),
    electoralRepo.getStatesLive(),
    electoralRepo.getElectionsLive(),
  ]);

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 lg:px-12">
      <div className="space-y-8">
        <header className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
          <span className="vt-mono-label text-vt-green">
            PHASE 7 | GROUNDED CIVIC ANALYTICS & CITATION-LOCKED QUERY ENGINE
          </span>
          <h1 className="mt-3 font-display text-[40px] uppercase leading-[0.95] tracking-[1px] text-vt-white sm:text-[58px]">
            GROUNDED ELECTION ASSISTANT
          </h1>
          <p className="mt-3 max-w-3xl font-sans text-sm leading-relaxed text-vt-muted">
            Query live Nigerian electoral coverage, 2027 INEC candidate lists,
            conflicting polling units, and citizen-vs-INEC discrepancy records.
            Every answer executes read-only database queries, cites source
            records directly, reports data completeness, and refuses winner
            projections, fraud allegations, or personal data requests.
          </p>
        </header>

        <InecAttributionBanner
          datasetLabel="electoral geography, party register, and 2027 candidate reference data"
          compact
        />

        <AssistantClient
          states={states.map((s) => ({
            id: String(s.id),
            label: `${s.inecCode} - ${s.name}`,
          }))}
          elections={elections.slice(0, 150).map((e) => ({
            id: e.id,
            label: e.title,
          }))}
        />

        <div className="space-y-4">
          <span className="vt-mono-label text-vt-secondary">
            LIVE NATIONAL & 2027 CONTEST ANALYTICS
          </span>
          <AnalyticsCharts overview={overview} />
        </div>
      </div>
    </div>
  );
}
