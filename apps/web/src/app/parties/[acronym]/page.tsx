import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, ShieldCheck, Users } from "lucide-react";
import { electoralRepo } from "@/lib/electoral-repo";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { JsonLd } from "@/components/json-ld";
import { PartyLogoBadge } from "@/components/party-logo-badge";
import { StatusPill } from "@/components/status-pill";
import {
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { findPartyBySlug, slugifySegment } from "@/lib/seo-slugs";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ acronym: string }>;
}): Promise<Metadata> {
  const { acronym } = await params;
  const parties = await electoralRepo.getPoliticalPartiesLive();
  const party = findPartyBySlug(parties, acronym);
  if (!party) return { title: "Political Party Not Found" };

  const slug = slugifySegment(party.acronym);

  return buildPageMetadata({
    title: `${party.acronym} (${party.name}) 2027 Election Candidates & Ballot Profile`,
    description: `Official INEC ballot profile for ${party.name} (${party.acronym}): registration status, headquarters, 2027 Nigerian General Election candidates, and equal-access polling-unit transparency.`,
    path: `/parties/${slug}`,
    keywords: [
      `${party.acronym} 2027 candidates Nigeria`,
      `${party.name} 2027 election`,
      `${party.acronym} Nigeria election results 2027`,
      `INEC ${party.acronym} ballot logo candidates`,
    ],
  });
}

export default async function PartyProfilePage({
  params,
}: {
  params: Promise<{ acronym: string }>;
}) {
  const { acronym } = await params;
  const parties = await electoralRepo.getPoliticalPartiesLive();
  const party = findPartyBySlug(parties, acronym);
  if (!party) notFound();

  const slug = slugifySegment(party.acronym);
  const candidacies = await electoralRepo.getCandidaciesLive({
    partyId: party.id,
    limit: 120,
  });

  const faqs = [
    {
      question: `Is ${party.name} (${party.acronym}) officially registered with INEC for 2027?`,
      answer: `Yes. ${party.name} (${party.acronym}) carries registration status "${party.registrationStatus}" in Nigeria's statutory INEC Political Parties register${party.headquarters ? ` with national headquarters in ${party.headquarters}` : ""}.`,
    },
    {
      question: `How does VoteTrace Nigeria ensure equal treatment for ${party.acronym} and all 22 parties?`,
      answer:
        "Under our Governance Charter, every political party receives equal API read access, identical Form EC8A ballot rendering, and neutral non-partisan discrepancy comparisons without ever projecting winners.",
    },
    {
      question: `Can ${party.acronym} party agents or citizens inspect polling-unit evidence bundles?`,
      answer:
        "Yes. All verified polling-unit evidence packages and Evidence Act Section 84 SHA-256 manifests are openly verifiable on /integrity and /partners.",
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Political Parties", path: "/parties" },
            { name: party.acronym, path: `/parties/${slug}` },
          ]),
          buildDatasetJsonLd({
            name: `${party.name} (${party.acronym}) 2027 INEC Candidacy & Ballot Record`,
            description: `Versioned 2027 candidacies and official ballot profile for ${party.name} (${party.acronym}) in Nigeria.`,
            path: `/parties/${slug}`,
            keywords: [
              `${party.acronym} candidates 2027`,
              party.name,
              "INEC registered political parties Nigeria",
            ],
          }),
          buildFaqJsonLd(faqs),
        ]}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[1.3px] text-vt-secondary"
      >
        <Link href="/" className="hover:text-vt-green">
          Home
        </Link>
        <span>/</span>
        <Link href="/parties" className="hover:text-vt-green">
          Political Parties
        </Link>
        <span>/</span>
        <span className="font-bold text-vt-white">{party.acronym}</span>
      </nav>

      <header className="rounded-feature border border-vt-frame bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <PartyLogoBadge
              acronym={party.acronym}
              name={party.name}
              logoUrl={party.logoUrl}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-ledger bg-[#111827] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-[1.4px] text-white">
                  {party.acronym}
                </span>
                <StatusPill
                  variant="CORROBORATED_EVIDENCE"
                  customLabel={party.registrationStatus}
                />
              </div>
              <h1 className="mt-2 font-display text-3xl tracking-wide text-vt-white sm:text-4xl">
                {party.name.toUpperCase()} ({party.acronym})
              </h1>
              <p className="mt-1 font-mono text-xs uppercase tracking-[1.3px] text-vt-secondary">
                Est: {party.foundedYear ?? "N/A"} · HQ: {party.headquarters ?? "Abuja"}
                {party.nationalChairman ? ` · Chairman: ${party.nationalChairman}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/candidates" className="vt-btn-primary inline-flex items-center gap-1.5 text-xs">
              <Users className="h-3.5 w-3.5" />
              <span>Filter All 2027 Candidates</span>
            </Link>
            <Link href="/polling-units" className="vt-btn-secondary inline-flex items-center gap-1.5 text-xs">
              <MapPin className="h-3.5 w-3.5" />
              <span>Adopt a Polling Unit</span>
            </Link>
          </div>
        </div>

        <div className="mt-5">
          <InecAttributionBanner
            datasetLabel={`${party.acronym} ballot registration and 2027 candidacies`}
            sourceUrl="https://www.inecnigeria.org/parties"
            compact
          />
        </div>
      </header>

      {/* Party Candidacies Table */}
      <section className="mt-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vt-frame pb-2">
          <h2 className="font-sans text-2xl font-bold text-vt-white">
            2027 General Election Candidacies for {party.acronym} ({candidacies.length} shown)
          </h2>
          <Link href="/dashboard" className="font-mono text-xs font-bold uppercase text-vt-green underline">
            View National Coverage Dashboard
          </Link>
        </div>

        {candidacies.length === 0 ? (
          <div className="rounded-feature border border-vt-frame bg-white p-6 text-sm text-vt-muted">
            No versioned candidacies loaded yet for {party.acronym}. Check the full{" "}
            <Link href="/candidates" className="font-semibold text-vt-green underline">
              2027 Candidates Explorer
            </Link>{" "}
            as INEC publishes Section 32 updates.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-feature border border-vt-frame bg-white shadow-sm">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-vt-frame bg-vt-slate/60 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">State / Constituency</th>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Running Mate</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vt-frame">
                {candidacies.map((c) => (
                  <tr key={c.id} className="hover:bg-vt-slate/30">
                    <td className="px-4 py-3 font-mono text-xs uppercase text-vt-green">
                      {c.electionCategory.replace(/_/g, " ")}
                    </td>
                    <td className="px-4 py-3 text-vt-white">
                      {c.constituencyName || c.stateName || c.electionTitle}
                    </td>
                    <td className="px-4 py-3 font-semibold text-vt-white">
                      {c.candidate.fullName}
                    </td>
                    <td className="px-4 py-3 text-vt-secondary">
                      {c.runningMate?.fullName ?? "Not listed"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase text-vt-secondary">
                      {c.candidacyStatus} (v{c.versionNumber})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Equal-Access Strip Across All 22 Parties */}
      <section className="mt-10 border-t border-vt-frame pt-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="vt-mono-label text-vt-green">
            ALL {parties.length} INEC-REGISTERED POLITICAL PARTIES (EQUAL ACCESS DIRECTORY)
          </h2>
          <Link href="/parties" className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-vt-green hover:underline">
            <span>Compare All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {parties.map((other) => {
            const active = other.id === party.id;
            return (
              <Link
                key={other.id}
                href={`/parties/${slugifySegment(other.acronym)}`}
                className={`rounded-ledger border px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                  active
                    ? "border-vt-green bg-vt-green text-white"
                    : "border-vt-frame bg-white text-vt-white hover:border-vt-green hover:text-vt-green"
                }`}
              >
                {other.acronym}
              </Link>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-10 rounded-feature border border-vt-frame bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-vt-green">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="vt-mono-label text-vt-green">
            {party.acronym} BALLOT &amp; TRANSPARENCY FAQ
          </h2>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-ledger border border-vt-frame bg-vt-slate/40 p-4">
              <h3 className="font-sans text-sm font-bold text-vt-white">
                {faq.question}
              </h3>
              <p className="mt-2 font-sans text-sm leading-relaxed text-vt-muted">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
