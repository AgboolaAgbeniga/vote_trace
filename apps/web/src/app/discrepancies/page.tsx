import { electoralRepo } from "@/lib/electoral-repo";
import { reconciliationRepo } from "@/lib/reconciliation-repo";
import { DiscrepanciesClient } from "@/components/discrepancies-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Citizen vs Official INEC Discrepancy Tracker",
  description:
    "Audit factual numerical differences between corroborated citizen Form EC8A records and published INEC collation figures (EC8A to EC8E) with full evidence trails.",
  path: "/discrepancies",
  keywords: [
    "Form EC8A vs INEC IReV comparison",
    "Nigeria election result discrepancies tracker",
    "EC8A EC8B EC8C EC8D EC8E collation audit",
  ],
});

export default async function DiscrepanciesPage() {
  const [initialItems, states, elections] = await Promise.all([
    reconciliationRepo.listDiscrepancies({ limit: 100 }),
    electoralRepo.getStatesLive(),
    electoralRepo.getElectionsLive(),
  ]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 lg:px-12">
      <div className="space-y-6">
        <TranslatedPageHeader
          eyebrowKey="discrepanciesEyebrow"
          titleKey="discrepanciesTitle"
          descriptionKey="discrepanciesDesc"
        />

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
