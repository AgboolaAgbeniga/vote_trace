import { resultsRepo } from "@/lib/results-repo";
import { NigeriaMapClient } from "@/components/nigeria-map-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";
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
      <TranslatedPageHeader
        eyebrowKey="mapEyebrow"
        titleKey="mapTitle"
        descriptionKey="mapDesc"
      >
        <div className="mt-4">
          <InecAttributionBanner
            datasetLabel="37-state electoral hierarchy and 176,846 polling-unit totals"
            compact
          />
        </div>
      </TranslatedPageHeader>

      <div className="mt-8">
        <NigeriaMapClient overview={overview} />
      </div>
    </div>
  );
}
