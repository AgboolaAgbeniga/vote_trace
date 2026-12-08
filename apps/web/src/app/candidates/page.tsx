import Link from "next/link";
import { electoralRepo } from "@/lib/electoral-repo";
import type { ElectionCategory } from "@votetrace/shared";
import { StatusPill } from "@/components/status-pill";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { FileText, History } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "2027 Nigeria Election Candidates (INEC Lists)",
  description:
    "Browse official INEC-published 2027 Presidential, Governorship, Senatorial, House of Reps, and State Assembly candidacies with full versioned substitution history.",
  path: "/candidates",
  keywords: [
    "2027 Nigeria presidential candidates list INEC",
    "2027 governorship senatorial house of reps candidates Nigeria",
    "INEC final list of candidates 2027",
  ],
});

const CATEGORIES: Array<{ label: string; value?: ElectionCategory }> = [
  { label: "ALL CONTESTS" },
  { label: "PRESIDENTIAL", value: "PRESIDENTIAL" },
  { label: "GOVERNORSHIP", value: "GOVERNORSHIP" },
  { label: "SENATORIAL", value: "SENATORIAL" },
  { label: "HOUSE OF REPS", value: "HOUSE_OF_REPS" },
  { label: "STATE ASSEMBLY", value: "STATE_HOUSE_OF_ASSEMBLY" },
];

export default async function CandidatesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: ElectionCategory; history?: string }>;
}) {
  const sp = await searchParams;
  const activeCategory = sp.category;
  const includeHistory = sp.history === "true";

  const [elections, candidacies] = await Promise.all([
    electoralRepo.getElectionsLive({ category: activeCategory }),
    electoralRepo.getCandidaciesLive({
      category: activeCategory,
      includeHistory,
    }),
  ]);
  const partiesByElection =
    await electoralRepo.getParticipatingPartiesByElectionIdsLive(
      elections.map((e) => e.id)
    );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <div className="border-b border-vt-frame pb-8">
        <span className="vt-mono-label text-vt-green">
          MODULE A.2 · VERSIONED CANDIDACIES & ELECTION TEMPLATES
        </span>
        <h1 className="mt-2 font-display text-[36px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[54px] lg:text-[68px]">
          2027 ELECTIONS & CANDIDATES
        </h1>
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          Candidate records are versioned non-destructively: withdrawals, party
          substitutions, and court-ordered updates append a new version rather
          than overwriting historical publications. Reporting forms dynamically
          load strictly the parties contesting the selected election.
        </p>

        <div className="mt-5">
          <InecAttributionBanner
            datasetLabel="2023 and 2027 published candidate lists"
            sourceUrl="https://www.inecnigeria.org/press"
            compact
          />
        </div>

        {/* Category Filter Pills + Audit History Toggle */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.value;
              const href = cat.value
                ? `/candidates?category=${cat.value}${
                    includeHistory ? "&history=true" : ""
                  }`
                : `/candidates${includeHistory ? "?history=true" : ""}`;
              return (
                <Link
                  key={cat.label}
                  href={href}
                  className={
                    selected ? "vt-btn-primary" : "vt-btn-secondary font-mono text-xs uppercase tracking-[1.4px]"
                  }
                >
                  {cat.label}
                </Link>
              );
            })}
          </div>

          <Link
            href={`/candidates?${
              activeCategory ? `category=${activeCategory}&` : ""
            }history=${includeHistory ? "false" : "true"}`}
            className="vt-btn-outline gap-2"
          >
            <History className="h-4 w-4" />
            <span>
              {includeHistory
                ? "HIDE SUPERSEDED VERSIONS"
                : "SHOW SUBSTITUTION HISTORY (V1 → V2)"}
            </span>
          </Link>
        </div>
      </div>

      {/* Election-Specific Form EC8A Template Schemas */}
      <section className="mt-8">
        <h2 className="vt-mono-label text-vt-green">
          CONFIGURED ELECTION CATEGORIES & FORM EC8A SCHEMAS ({elections.length})
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {elections.map((elec) => {
            const participatingParties = partiesByElection[elec.id] ?? [];
            return (
              <div
                key={elec.id}
                className="rounded-tile border border-vt-frame bg-vt-slate p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-ledger bg-vt-flag px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[1.5px] text-white">
                    FORM {elec.officialFormCode}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary tabular-nums">
                    {elec.electionDate}
                  </span>
                </div>
                <h3 className="mt-3 font-sans text-lg font-bold text-vt-white">
                  {elec.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[1.2px] text-vt-hover">
                  PARTICIPATING PARTIES IN CONTEST:{" "}
                  {participatingParties.map((p) => p.acronym).join(", ")} (
                  {participatingParties.length})
                </p>
                <p className="mt-2 font-sans text-xs text-vt-secondary">
                  Sheet Band: {elec.formTemplateSchema.paperColorBand} ·{" "}
                  {elec.formTemplateSchema.summaryFields.length} EC8A summary
                  lines + deterministic Electoral Act over-voting check.
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Versioned Candidacy Cards */}
      <section className="mt-12">
        <h2 className="vt-mono-label text-vt-green">
          PUBLISHED CANDIDACY RECORDS ({candidacies.length})
        </h2>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {candidacies.map((cy) => (
            <article
              key={cy.id}
              className={`rounded-tile border p-6 ${
                cy.isCurrent
                  ? "border-vt-white bg-vt-canvas"
                  : "border-vt-amber bg-vt-slate/50"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-ledger bg-vt-white px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-[1.5px] text-white">
                    {cy.party.acronym}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary">
                    VERSION V{cy.versionNumber}
                  </span>
                </div>

                <StatusPill
                  variant={
                    !cy.isCurrent
                      ? "UNDER_VERIFICATION"
                      : cy.candidacyStatus === "COURT_ORDERED"
                      ? "CONFLICTING_SUBMISSIONS"
                      : "CORROBORATED_EVIDENCE"
                  }
                  customLabel={
                    !cy.isCurrent
                      ? `SUPERSEDED (V${cy.versionNumber})`
                      : `${cy.candidacyStatus} · V${cy.versionNumber}`
                  }
                />
              </div>

              <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-vt-green">
                {cy.electionTitle} · {cy.stateName}
              </p>

              <h3 className="mt-1.5 font-sans text-xl font-bold text-vt-white">
                {cy.candidate.fullName}
              </h3>

              {cy.runningMate && (
                <p className="mt-1 font-sans text-sm text-vt-muted">
                  Running Mate: <strong>{cy.runningMate.fullName}</strong>
                </p>
              )}

              {cy.changeReason && (
                <p className="mt-3 rounded-ledger border border-vt-emerald bg-vt-mint-tint px-3 py-2 font-sans text-xs text-vt-rail">
                  Audit Note: {cy.changeReason}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-vt-frame pt-4 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary">
                <span>PUBLISHED: {cy.publicationDate}</span>
                <a
                  href={cy.sourceDocumentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="vt-link inline-flex items-center gap-1 text-vt-green"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>OFFICIAL SOURCE ↗</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
