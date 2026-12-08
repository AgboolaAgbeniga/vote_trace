import { electoralRepo } from "@/lib/electoral-repo";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { TranslatedPageHeader } from "@/components/translated-page-header";
import { PartiesView } from "@/components/parties-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Registered Political Parties in Nigeria (2027)",
  description:
    "Official directory of all INEC-registered political parties contesting the 2027 Nigerian General Elections, acronyms, and active ballot participation.",
  path: "/parties",
  keywords: [
    "INEC registered political parties 2027",
    "22 political parties in Nigeria",
    "Nigerian political party acronyms",
  ],
});

export default async function PartiesPage() {
  const parties = await electoralRepo.getPoliticalPartiesLive();

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <TranslatedPageHeader
        eyebrowKey="partiesEyebrow"
        titleKey="partiesTitle"
        descriptionKey="partiesDesc"
        titleSuffix={`(${parties.length})`}
      />

      <div className="mt-6">
        <InecAttributionBanner
          datasetLabel="registered political-party records"
          sourceUrl="https://www.inecnigeria.org/parties"
        />
      </div>

      <PartiesView parties={parties} />
    </div>
  );
}
