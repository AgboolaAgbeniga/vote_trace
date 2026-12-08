import type { Metadata } from "next";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { governanceRepo } from "@/lib/governance-repo";
import { resultsRepo } from "@/lib/results-repo";
import { PartnerPortalClient } from "@/components/partner-portal-client";
import { SdgAlignmentSection } from "@/components/sdg-alignment-section";
import { TranslatedPageHeader } from "@/components/translated-page-header";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Observers, CSO & Political Party Situation Room",
  description:
    "Equal-access election transparency portal for international observer missions, domestic CSOs, accredited media, and political parties with zero-PII data feeds and SHA-256 verifiable briefings.",
};

export default async function PartnersPage() {
  const [citizen, publicPartners, states, parties, elections, overview] =
    await Promise.all([
      authRepo.getCurrentCitizen(),
      governanceRepo.listPublicAccreditedPartners(),
      electoralRepo.getStatesLive(),
      electoralRepo.getPoliticalPartiesLive(),
      electoralRepo.getElectionsLive(),
      resultsRepo.getNationalOverview(),
    ]);

  const workspace = citizen
    ? await governanceRepo.getPartnerWorkspaceForUser(citizen.user.id)
    : null;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12">
      <div className="space-y-8">
        <TranslatedPageHeader
          eyebrowKey="partnersEyebrow"
          titleKey="partnersTitle"
          descriptionKey="partnersDesc"
        />

        <PartnerPortalClient
          isAuthenticated={Boolean(citizen)}
          userRole={citizen?.user.role ?? null}
          workspace={workspace}
          publicPartners={publicPartners}
          states={states.map((s) => ({
            id: s.id,
            name: s.name,
            geopoliticalZone: s.geopoliticalZone,
          }))}
          parties={parties.map((p) => ({
            id: p.id,
            acronym: p.acronym,
            name: p.name,
          }))}
          elections={elections.map((e) => ({
            id: e.id,
            title: e.title,
            category: e.category,
          }))}
          nationalCoverage={overview.states}
        />

        <SdgAlignmentSection compact />
      </div>
    </div>
  );
}
