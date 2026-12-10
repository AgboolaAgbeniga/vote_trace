import type { Metadata } from "next";
import Link from "next/link";
import { electoralRepo } from "@/lib/electoral-repo";
import { resultsRepo } from "@/lib/results-repo";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { DashboardClient } from "@/components/dashboard-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";
import { buildPageMetadata } from "@/lib/seo";

const NATIONAL_DASHBOARD_META = {
  title: "2027 Election Coverage Dashboard",
  description:
    "Explore live citizen reporting coverage across all 36 States, FCT, 774 LGAs, and 8,809 Wards. Citizen evidence is displayed separately from official INEC records.",
  path: "/dashboard",
  keywords: [
    "Nigeria 2027 election results dashboard",
    "polling unit results by state LGA ward",
    "Form EC8A citizen tally tracker",
  ],
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ election_id?: string; state_id?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const parsedStateId = sp.state_id ? Number(sp.state_id) : NaN;
  if (Number.isInteger(parsedStateId) && parsedStateId >= 1 && parsedStateId <= 37) {
    const states = await electoralRepo.getStatesLive();
    const state = states.find((s) => s.id === parsedStateId);
    if (state) {
      const displayLabel =
        state.name.toUpperCase() === "FCT" ? "FCT Abuja" : `${state.name} State`;
      return buildPageMetadata({
        title: `${displayLabel} 2027 Election Coverage Dashboard`,
        description: `Explore live citizen polling-unit reporting coverage across ${displayLabel} (${state.officialPuCount.toLocaleString()} official INEC polling units in ${state.geopoliticalZone}). Citizen evidence is displayed separately from official INEC records.`,
        path: `/dashboard?state_id=${state.id}`,
        keywords: [
          `${state.name} 2027 election results`,
          `${state.name} INEC polling units`,
          `VoteTrace Nigeria ${state.name}`,
        ],
      });
    }
  }
  return buildPageMetadata(NATIONAL_DASHBOARD_META);
}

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
        links={[
          { href: "/assistant", labelKey: "dashboardBtnAssistant", variant: "outline" },
          { href: "/discrepancies", labelKey: "dashboardBtnDiscrepancies", variant: "secondary" },
        ]}
      >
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
