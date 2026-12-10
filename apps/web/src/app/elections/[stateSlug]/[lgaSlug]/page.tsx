import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import { electoralRepo } from "@/lib/electoral-repo";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { JsonLd } from "@/components/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import {
  findLgaBySlug,
  findStateBySlug,
  getStateDisplayName,
  getStateSlug,
  slugifySegment,
} from "@/lib/seo-slugs";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ stateSlug: string; lgaSlug: string }>;
}): Promise<Metadata> {
  const { stateSlug, lgaSlug } = await params;
  const states = await electoralRepo.getStatesLive();
  const state = findStateBySlug(states, stateSlug);
  if (!state) return { title: "Location Not Found" };

  const lgas = await electoralRepo.getLocalGovernmentsLive(state.id);
  const lga = findLgaBySlug(lgas, lgaSlug);
  if (!lga) return { title: "LGA Not Found" };

  const displayName = getStateDisplayName(state.name);
  const canonicalStateSlug = getStateSlug(state.name);
  const canonicalLgaSlug = slugifySegment(lga.name);

  return buildPageMetadata({
    title: `${lga.name} LGA, ${displayName} 2027 Polling Units, Wards & Results`,
    description: `Official INEC polling unit and ward directory for ${lga.name} Local Government Area, ${displayName}: ${lga.officialWardCount} Registration Areas/Wards and ${lga.officialPuCount.toLocaleString()} polling units for the 2027 General Elections.`,
    path: `/elections/${canonicalStateSlug}/${canonicalLgaSlug}`,
    keywords: [
      `${lga.name} LGA polling units`,
      `check polling unit in ${lga.name} ${state.name}`,
      `${lga.name} INEC wards list`,
      `${lga.name} ${state.name} 2027 election results`,
    ],
  });
}

export default async function LgaPollingUnitsDirectoryPage({
  params,
}: {
  params: Promise<{ stateSlug: string; lgaSlug: string }>;
}) {
  const { stateSlug, lgaSlug } = await params;
  const states = await electoralRepo.getStatesLive();
  const state = findStateBySlug(states, stateSlug);
  if (!state) notFound();

  const lgas = await electoralRepo.getLocalGovernmentsLive(state.id);
  const lga = findLgaBySlug(lgas, lgaSlug);
  if (!lga) notFound();

  const displayName = getStateDisplayName(state.name);
  const canonicalStateSlug = getStateSlug(state.name);
  const canonicalLgaSlug = slugifySegment(lga.name);

  const [wards, pollingUnits] = await Promise.all([
    electoralRepo.getWardsLive(lga.id),
    electoralRepo.getPollingUnitsLive({ lgaId: lga.id, limit: 120 }),
  ]);

  const neighboringLgas = lgas.filter((other) => other.id !== lga.id).slice(0, 12);

  const faqs = [
    {
      question: `How many Registration Wards and INEC Polling Units are in ${lga.name} LGA, ${displayName}?`,
      answer: `${lga.name} Local Government Area (INEC Code ${lga.inecCode}) comprises ${lga.officialWardCount} Registration Areas/Wards and ${lga.officialPuCount.toLocaleString()} official INEC polling units.`,
    },
    {
      question: `How do I verify my exact polling unit in ${lga.name} LGA for 2027?`,
      answer: `Browse the ward and polling unit tables on this page, click any unit to view its live Form EC8A citizen documentation timeline, or search by full INEC PU code on VoteTrace's Polling Unit Finder.`,
    },
    {
      question: `Can citizens submit Form EC8A results from ${lga.name} LGA?`,
      answer:
        "Yes. Any citizen observing the public presiding-officer announcement at a polling unit in this LGA can upload a photograph and vote count sealed with SHA-256 and Merkle verification.",
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "2027 Elections", path: "/elections" },
            { name: displayName, path: `/elections/${canonicalStateSlug}` },
            {
              name: `${lga.name} LGA`,
              path: `/elections/${canonicalStateSlug}/${canonicalLgaSlug}`,
            },
          ]),
          buildDatasetJsonLd({
            name: `${lga.name} LGA (${displayName}) Official INEC Wards & Polling Units`,
            description: `Directory of ${lga.officialWardCount} wards and ${lga.officialPuCount.toLocaleString()} INEC polling units in ${lga.name} LGA, ${displayName}.`,
            path: `/elections/${canonicalStateSlug}/${canonicalLgaSlug}`,
            keywords: [
              `${lga.name} polling units`,
              `${lga.name} INEC wards`,
              `${displayName} 2027 elections`,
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
        <Link href={`/elections/${canonicalStateSlug}`} className="hover:text-vt-green">
          {displayName}
        </Link>
        <span>/</span>
        <span className="font-bold text-vt-white">{lga.name} LGA</span>
      </nav>

      <header className="border-b border-vt-frame pb-6">
        <span className="vt-mono-label text-vt-green">
          {displayName.toUpperCase()} · INEC LGA CODE {lga.inecCode}
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-wide text-vt-white sm:text-5xl">
          {lga.name.toUpperCase()} LGA 2027 POLLING UNITS &amp; WARDS
        </h1>
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          Official electoral ward and polling-unit register for{" "}
          <strong>{lga.name} Local Government Area</strong> in {displayName}. Click any
          polling unit below to inspect its evidence timeline or adopt it as a citizen monitor for
          2027.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/polling-units?state_id=${state.id}`}
            className="vt-btn-primary inline-flex items-center gap-2"
          >
            <MapPin className="h-4 w-4" />
            <span>Adopt a Polling Unit in {lga.name}</span>
          </Link>
          <Link href="/submit" className="vt-btn-secondary inline-flex items-center gap-2">
            <span>Submit Form EC8A Proof</span>
          </Link>
          <Link
            href={`/dashboard?state_id=${state.id}`}
            className="vt-btn-outline inline-flex items-center gap-2"
          >
            <span>View {state.name} State Results</span>
          </Link>
        </div>

        <div className="mt-5">
          <InecAttributionBanner
            datasetLabel={`${lga.name} LGA ward and polling-unit delimitation records`}
            compact
          />
        </div>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-secondary">INEC LGA Code</p>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {lga.inecCode}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-secondary">Registration Areas / Wards</p>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {lga.officialWardCount}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-green">Official Polling Units</p>
          <p className="mt-2 font-display text-3xl text-vt-green tabular-nums">
            {lga.officialPuCount.toLocaleString()}
          </p>
        </div>
      </section>

      {/* Wards Table */}
      <section className="mt-10 space-y-4">
        <h2 className="font-sans text-2xl font-bold text-vt-white">
          Registration Areas / Wards in {lga.name} ({wards.length})
        </h2>
        <div className="overflow-x-auto rounded-feature border border-vt-frame bg-white shadow-sm">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-vt-frame bg-vt-slate/60 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary">
              <tr>
                <th className="px-4 py-3">Ward Code</th>
                <th className="px-4 py-3">Registration Area / Ward Name</th>
                <th className="px-4 py-3">Official Polling Units</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vt-frame">
              {wards.map((ward) => (
                <tr key={ward.id} className="hover:bg-vt-slate/30">
                  <td className="px-4 py-3 font-mono font-bold text-vt-green">
                    {ward.inecCode}
                  </td>
                  <td className="px-4 py-3 font-semibold text-vt-white">
                    {ward.name}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-vt-muted">
                    {ward.officialPuCount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Polling Units Table */}
      <section className="mt-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-sans text-2xl font-bold text-vt-white">
            Polling Units in {lga.name} LGA (Showing {pollingUnits.length} of{" "}
            {lga.officialPuCount.toLocaleString()})
          </h2>
          <Link
            href={`/polling-units?state_id=${state.id}`}
            className="font-mono text-xs font-bold uppercase text-vt-green underline"
          >
            Search Full {lga.name} Register
          </Link>
        </div>

        <div className="overflow-x-auto rounded-feature border border-vt-frame bg-white shadow-sm">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="border-b border-vt-frame bg-vt-slate/60 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary">
              <tr>
                <th className="px-4 py-3">INEC PU Code</th>
                <th className="px-4 py-3">Polling Unit Name / Location</th>
                <th className="px-4 py-3">Ward</th>
                <th className="px-4 py-3">2027 Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vt-frame">
              {pollingUnits.map((pu) => (
                <tr key={pu.id} className="hover:bg-vt-slate/30">
                  <td className="px-4 py-3 font-mono font-bold text-vt-green">
                    {pu.puCode}
                  </td>
                  <td className="px-4 py-3 font-semibold text-vt-white">
                    {pu.name}
                  </td>
                  <td className="px-4 py-3 text-vt-secondary">{pu.wardName}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/results/polling-unit/${pu.id}`}
                      className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-vt-green hover:underline"
                    >
                      <span>Open Ledger</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Neighboring LGAs */}
      {neighboringLgas.length > 0 && (
        <section className="mt-12 border-t border-vt-frame pt-6">
          <h2 className="vt-mono-label text-vt-green">
            OTHER LOCAL GOVERNMENT AREAS IN {displayName.toUpperCase()}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {neighboringLgas.map((other) => (
              <Link
                key={other.id}
                href={`/elections/${canonicalStateSlug}/${slugifySegment(other.name)}`}
                className="rounded-ledger border border-vt-frame bg-white px-3 py-1.5 font-mono text-xs text-vt-white hover:border-vt-green hover:text-vt-green"
              >
                {other.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* LGA FAQ */}
      <section className="mt-10 rounded-feature border border-vt-frame bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-vt-green">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="vt-mono-label text-vt-green">
            {lga.name.toUpperCase()} LGA VOTER &amp; VERIFICATION FAQ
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
