import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BarChart3, MapPin, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { electoralRepo } from "@/lib/electoral-repo";
import { resultsRepo } from "@/lib/results-repo";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { JsonLd } from "@/components/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  WHATSAPP_CHANNEL_URL,
} from "@/lib/seo";
import {
  findStateBySlug,
  getStateDisplayName,
  getStateSlug,
  slugifySegment,
} from "@/lib/seo-slugs";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ stateSlug: string }>;
}): Promise<Metadata> {
  const { stateSlug } = await params;
  const states = await electoralRepo.getStatesLive();
  const state = findStateBySlug(states, stateSlug);

  if (!state) {
    return { title: "State Not Found" };
  }

  const displayName = getStateDisplayName(state.name);
  const canonicalSlug = getStateSlug(state.name);

  return buildPageMetadata({
    title: `${displayName} 2027 Election Results, Polling Units & Candidates`,
    description: `Browse all ${state.officialLgaCount} LGAs, ${state.officialWardCount.toLocaleString()} Wards, and ${state.officialPuCount.toLocaleString()} INEC polling units in ${displayName} (${state.geopoliticalZone}). Document Form EC8A sheets and audit 2027 candidacies.`,
    path: `/elections/${canonicalSlug}`,
    keywords: [
      `${displayName} 2027 election results`,
      `${state.name} INEC polling units list`,
      `${state.name} Local Government Areas wards`,
      `${state.name} 2027 governorship candidates`,
      `VoteTrace ${state.name}`,
    ],
  });
}

export default async function StateElectionHubPage({
  params,
}: {
  params: Promise<{ stateSlug: string }>;
}) {
  const { stateSlug } = await params;
  const states = await electoralRepo.getStatesLive();
  const state = findStateBySlug(states, stateSlug);
  if (!state) notFound();

  const displayName = getStateDisplayName(state.name);
  const canonicalSlug = getStateSlug(state.name);

  const [lgas, stateElections, stateCandidacies, overview] = await Promise.all([
    electoralRepo.getLocalGovernmentsLive(state.id),
    electoralRepo.getElectionsLive({ stateId: state.id }),
    electoralRepo.getCandidaciesLive({ stateId: state.id, limit: 400 }),
    resultsRepo.getNationalOverview(),
  ]);

  const liveState = overview.states.find((s) => s.stateId === state.id);
  const topCandidacies = stateCandidacies.slice(0, 30);

  const faqs = [
    {
      question: `How many INEC polling units and LGAs are in ${displayName}?`,
      answer: `${displayName} (${state.geopoliticalZone}, Capital: ${state.capital}) has ${state.officialLgaCount} Local Government Areas, ${state.officialWardCount.toLocaleString()} Registration Areas/Wards, and ${state.officialPuCount.toLocaleString()} official INEC polling units.`,
    },
    {
      question: `How can citizens verify ${displayName} 2027 Form EC8A results on VoteTrace?`,
      answer: `Citizens present at polling units in ${displayName} submit Form EC8A photographs sealed with client-side SHA-256 hashes, hourly RFC 6962 Merkle roots, and FreeTSA RFC 3161 timestamps for side-by-side comparison against INEC publications.`,
    },
    {
      question: `Does VoteTrace declare winners in ${displayName}?`,
      answer:
        "No. VoteTrace Nigeria preserves verifiable citizen evidence and highlights mathematical discrepancies neutrally without ever declaring winners.",
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "2027 Elections", path: "/elections" },
            { name: displayName, path: `/elections/${canonicalSlug}` },
          ]),
          buildDatasetJsonLd({
            name: `${displayName} 2027 INEC Polling Units, Wards & Election Coverage`,
            description: `Official INEC delimitation and citizen documentation index for ${displayName}: ${state.officialLgaCount} LGAs, ${state.officialWardCount.toLocaleString()} wards, and ${state.officialPuCount.toLocaleString()} polling units.`,
            path: `/elections/${canonicalSlug}`,
            keywords: [
              `${displayName} polling units`,
              `${state.name} 2027 elections`,
              `${state.name} LGAs`,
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
        <Link href="/elections" className="hover:text-vt-green">
          2027 Elections
        </Link>
        <span>/</span>
        <span className="font-bold text-vt-white">{displayName}</span>
      </nav>

      <header className="border-b border-vt-frame pb-6">
        <span className="vt-mono-label text-vt-green">
          {state.geopoliticalZone} · INEC STATE CODE {state.inecCode}
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-wide text-vt-white sm:text-5xl">
          {displayName.toUpperCase()} 2027 ELECTIONS &amp; POLLING UNITS
        </h1>
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          Official citizen transparency hub for {displayName} (Capital: {state.capital}).
          Select your Local Government Area below to inspect Registration Areas/Wards, look up
          polling-unit codes, or adopt a polling unit ahead of the 2027 Nigerian General Elections.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/polling-units?state_id=${state.id}`}
            className="vt-btn-primary inline-flex items-center gap-2"
          >
            <MapPin className="h-4 w-4" />
            <span>Adopt a Polling Unit in {state.name}</span>
          </Link>
          <Link
            href={`/dashboard?state_id=${state.id}`}
            className="vt-btn-secondary inline-flex items-center gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Live {state.name} Coverage Dashboard</span>
          </Link>
          <Link href="/submit" className="vt-btn-outline inline-flex items-center gap-2">
            <span>Document Form EC8A Result</span>
          </Link>
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="vt-btn-outline inline-flex items-center gap-2"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Join 2027 WhatsApp Channel</span>
          </a>
        </div>

        <div className="mt-5">
          <InecAttributionBanner
            datasetLabel={`${displayName} LGA, ward, polling-unit, and 2027 candidacy records`}
            compact
          />
        </div>
      </header>

      {/* State KPI Strip */}
      <section className="mt-8 grid gap-4 sm:grid-cols-4">
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-secondary">Official Polling Units</p>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {state.officialPuCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-secondary">Local Governments</p>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {state.officialLgaCount}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-secondary">Registration Wards</p>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {state.officialWardCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-green">Live Citizen Coverage</p>
          <p className="mt-2 font-display text-3xl text-vt-green tabular-nums">
            {liveState ? `${liveState.coveragePct}%` : "0%"}
          </p>
          <p className="mt-1 font-mono text-[11px] text-vt-secondary tabular-nums">
            {liveState?.reportingPuCount ?? 0} reporting PUs · {liveState?.corroboratedPuCount ?? 0} corroborated
          </p>
        </div>
      </section>

      {/* All LGAs Directory */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vt-frame pb-2">
          <h2 className="font-sans text-2xl font-bold text-vt-white">
            Local Government Areas in {displayName} ({lgas.length})
          </h2>
          <span className="vt-mono-label text-vt-secondary">
            Click any LGA for Ward &amp; Polling-Unit Directory
          </span>
        </div>

        {lgas.length === 0 ? (
          <div className="mt-4 rounded-feature border border-vt-frame bg-white p-6 text-sm text-vt-muted">
            Live LGA list is currently syncing. Use{" "}
            <Link href={`/polling-units?state_id=${state.id}`} className="text-vt-green underline">
              the Polling Unit Finder for {displayName}
            </Link>{" "}
            to search directly.
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lgas.map((lga) => (
              <Link
                key={lga.id}
                href={`/elections/${canonicalSlug}/${slugifySegment(lga.name)}`}
                className="group flex items-center justify-between rounded-tile border border-vt-frame bg-white p-4 shadow-sm transition-colors hover:border-vt-green"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[1.2px] text-vt-green">
                    LGA {lga.inecCode}
                  </p>
                  <h3 className="mt-1 truncate font-sans text-lg font-bold text-vt-white group-hover:text-vt-hover">
                    {lga.name}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-vt-secondary tabular-nums">
                    {lga.officialWardCount} Wards · {lga.officialPuCount.toLocaleString()} PUs
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-vt-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-vt-green" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* State 2027 Contests & Candidacies */}
      <section className="mt-12 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vt-frame pb-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-vt-green" />
            <h2 className="font-sans text-2xl font-bold text-vt-white">
              2027 Elections &amp; Verified Candidacies in {displayName}
            </h2>
          </div>
          <Link href="/candidates" className="font-mono text-xs font-bold uppercase text-vt-green underline">
            Explore All 15,128 2027 Candidacies
          </Link>
        </div>

        {stateElections.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {stateElections.slice(0, 12).map((elec) => (
              <span
                key={elec.id}
                className="rounded-ledger border border-vt-frame bg-white px-3 py-1.5 font-mono text-xs text-vt-white"
              >
                {elec.title} ({elec.officialFormCode})
              </span>
            ))}
          </div>
        )}

        {topCandidacies.length === 0 ? (
          <div className="rounded-feature border border-vt-frame bg-white p-6 text-sm text-vt-muted">
            View national and state-level 2027 candidacies on the{" "}
            <Link href="/candidates" className="font-semibold text-vt-green underline">
              2027 Candidates Directory
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto rounded-feature border border-vt-frame bg-white shadow-sm">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-vt-frame bg-vt-slate/60 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary">
                <tr>
                  <th className="px-4 py-3">Party</th>
                  <th className="px-4 py-3">Contest / Constituency</th>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Running Mate</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vt-frame">
                {topCandidacies.map((c) => (
                  <tr key={c.id} className="hover:bg-vt-slate/30">
                    <td className="px-4 py-3 font-mono font-bold text-vt-green">
                      <Link
                        href={`/parties/${slugifySegment(c.party.acronym)}`}
                        className="underline hover:text-vt-hover"
                      >
                        {c.party.acronym}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-vt-white">
                      {c.constituencyName || c.electionTitle}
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

      {/* State FAQ */}
      <section className="mt-12 rounded-feature border border-vt-frame bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-vt-green">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="vt-mono-label text-vt-green">
            {displayName.toUpperCase()} 2027 ELECTION QUESTIONS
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
