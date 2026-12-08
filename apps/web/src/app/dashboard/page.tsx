import Link from "next/link";
import { electoralRepo } from "@/lib/electoral-repo";
import { resultsRepo } from "@/lib/results-repo";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { DashboardClient } from "@/components/dashboard-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "2027 Election Coverage Dashboard",
  description:
    "Explore live citizen reporting coverage across all 36 States, FCT, 774 LGAs, and 8,809 Wards. Citizen evidence is displayed separately from official INEC records.",
  path: "/dashboard",
  keywords: [
    "Nigeria 2027 election results dashboard",
    "polling unit results by state LGA ward",
    "Form EC8A citizen tally tracker",
  ],
});

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ election_id?: string; state_id?: string }>;
}) {
  const sp = await searchParams;
  const electionId = sp.election_id ?? undefined;
  const initialStateId = sp.state_id ? Number(sp.state_id) : undefined;

  const [overview, elections] = await Promise.all([
    resultsRepo.getNationalOverview(electionId),
    electoralRepo.getElectionsLive(),
  ]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 lg:px-12">
      <TranslatedPageHeader
        eyebrowKey="dashboardEyebrow"
        titleKey="dashboardTitle"
        descriptionKey="dashboardDesc"
      >
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link href="/assistant" className="vt-btn-outline">
            OPEN GROUNDED ANALYTICS &amp; ASSISTANT
          </Link>
          <Link href="/discrepancies" className="vt-btn-secondary">
            DISCREPANCY EXPLORER
          </Link>
        </div>
        <div className="mt-4">
          <InecAttributionBanner
            datasetLabel="electoral geography, party, and candidate reference data"
            compact
          />
        </div>
      </TranslatedPageHeader>

      <div className="mt-8">
        <DashboardClient
          initialOverview={overview}
          elections={elections}
          initialStateId={
            initialStateId && !Number.isNaN(initialStateId)
              ? initialStateId
              : undefined
          }
        />
      </div>
    </div>
  );
}
