import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-feature border border-vt-frame bg-vt-mint-tint/35 px-5 py-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[1.3px] text-vt-green">
              NEW | 3-MINUTE INTERACTIVE BRIEFING &amp; PRINTABLE EXECUTIVE PDF
            </p>
            <p className="mt-0.5 font-sans text-sm text-vt-muted">
              Evaluating VoteTrace for your CSO, UN mission, faith peace desk, newsroom, or
              party secretariat? Walk through tailored capabilities asynchronously.
            </p>
          </div>
          <Link
            href="/partners/briefing"
            className="vt-btn-secondary inline-flex shrink-0 items-center gap-2 font-mono text-xs uppercase"
          >
            <span>Launch 3-Min Briefing</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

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
