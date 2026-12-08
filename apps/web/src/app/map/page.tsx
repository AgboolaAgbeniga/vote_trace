import { resultsRepo } from "@/lib/results-repo";
import { NigeriaMapClient } from "@/components/nigeria-map-client";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Nigeria 2027 Interactive Election Coverage Map",
  description:
    "View state-by-state polling-unit reporting coverage and verification statuses across Nigeria's 36 States and FCT on an accessible interactive choropleth map.",
  path: "/map",
  keywords: [
    "Nigeria 2027 election map",
    "interactive Nigeria polling unit coverage map",
    "36 states and FCT election map",
  ],
});

export default async function MapPage() {
  const overview = await resultsRepo.getNationalOverview();

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 lg:px-12">
      <div className="border-b border-vt-slate pb-6">
        <span className="vt-mono-label text-vt-green">
          PHASE 5 · OPENSTREETMAP + MAPLIBRE GL TRANSPARENCY MAP
        </span>
        <h1 className="mt-2 font-display text-[34px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[50px] lg:text-[64px]">
          NATIONWIDE COVERAGE MAP
        </h1>
        <p className="mt-2 max-w-3xl font-sans text-sm leading-relaxed text-vt-muted">
          Click any of Nigeria&apos;s 36 States + FCT to inspect real-time citizen
          polling-unit reporting coverage and drill down to LGA, Ward, and
          Polling-Unit dossiers.
        </p>
        <div className="mt-4">
          <InecAttributionBanner
            datasetLabel="37-state electoral hierarchy and 176,846 polling-unit totals"
            compact
          />
        </div>
      </div>

      <div className="mt-8">
        <NigeriaMapClient overview={overview} />
      </div>
    </div>
  );
}
