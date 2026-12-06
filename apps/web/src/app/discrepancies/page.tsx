import { electoralRepo } from "@/lib/electoral-repo";
import { reconciliationRepo } from "@/lib/reconciliation-repo";
import { DiscrepanciesClient } from "@/components/discrepancies-client";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Public Discrepancy Explorer | VoteTrace Nigeria",
  description:
    "Deterministic multi-tier comparison ledger between corroborated citizen evidence and official INEC published results.",
};

export default async function DiscrepanciesPage() {
  const [initialItems, states, elections] = await Promise.all([
    reconciliationRepo.listDiscrepancies({ limit: 100 }),
    electoralRepo.getStatesLive(),
    electoralRepo.getElectionsLive(),
  ]);

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 lg:px-12">
      <div className="space-y-6">
        <header className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
          <span className="vt-mono-label text-vt-green">
            PHASE 6 | MULTI-LEVEL DETERMINISTIC RECONCILIATION LEDGER
          </span>
          <h1 className="mt-3 font-display text-[40px] uppercase leading-[0.95] tracking-[1px] text-vt-white sm:text-[58px]">
            PUBLIC DISCREPANCY EXPLORER
          </h1>
          <p className="mt-3 max-w-3xl font-sans text-sm leading-relaxed text-vt-muted">
            Every entry below records a verified numerical or documentary
            difference between corroborated citizen evidence and official INEC
            Form EC8A publications, or between official lower-tier sheets and
            higher-tier Form EC8B through EC8E collation totals. VoteTrace
            presents factual figures only, preserves all competing records, and
            never alleges fraud or declares winners.
          </p>
        </header>

        <InecAttributionBanner
          datasetLabel="official election results, collation references, and polling-unit identification"
          compact
        />

        <DiscrepanciesClient
          initialItems={initialItems}
          states={states.map((s) => ({
            id: String(s.id),
            label: `${s.inecCode} - ${s.name}`,
          }))}
          elections={elections.slice(0, 150).map((e) => ({
            id: e.id,
            label: e.title,
          }))}
        />
      </div>
    </div>
  );
}
