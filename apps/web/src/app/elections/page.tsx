import Link from "next/link";
import { ArrowRight, Compass, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { electoralRepo } from "@/lib/electoral-repo";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { JsonLd } from "@/components/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  WHATSAPP_CHANNEL_URL,
} from "@/lib/seo";
import { getStateDisplayName, getStateSlug } from "@/lib/seo-slugs";

export const revalidate = 3600;

export const metadata = buildPageMetadata({
  title: "2027 Nigerian General Elections by State (36 States + FCT & 774 LGAs)",
  description:
    "Browse all 36 Nigerian States, FCT Abuja, 774 Local Government Areas, 8,809 Wards, and 176,846 INEC polling units with live citizen evidence tracking and 2027 candidates.",
  path: "/elections",
  keywords: [
    "Nigeria 2027 general elections by state",
    "36 states and FCT polling units Nigeria",
    "774 LGA INEC directory Nigeria",
    "2027 election results by state Nigeria",
  ],
});

export default async function ElectionsDirectoryPage() {
  const states = await electoralRepo.getStatesLive();
  const zonesMap = new Map<string, typeof states>();

  for (const st of states) {
    const bucket = zonesMap.get(st.geopoliticalZone) ?? [];
    bucket.push(st);
    zonesMap.set(st.geopoliticalZone, bucket);
  }

  const totalPus = states.reduce((acc, s) => acc + s.officialPuCount, 0);
  const totalLgas = states.reduce((acc, s) => acc + s.officialLgaCount, 0);
  const totalWards = states.reduce((acc, s) => acc + s.officialWardCount, 0);

  const faqs = [
    {
      question: "How many states and polling units are covered for Nigeria's 2027 General Elections?",
      answer: `VoteTrace Nigeria tracks all ${states.length} States plus FCT Abuja, covering ${totalLgas.toLocaleString()} Local Government Areas, ${totalWards.toLocaleString()} Registration Areas/Wards, and ${totalPus.toLocaleString()} official INEC polling units.`,
    },
    {
      question: "Does VoteTrace Nigeria declare election winners from citizen submissions?",
      answer:
        "No. Under our Non-Partisan Charter, VoteTrace Nigeria preserves citizen-captured Form EC8A photographs and figures with SHA-256 and Merkle verification, and never declares or projects election winners.",
    },
    {
      question: "How can I adopt or document my polling unit for 2027?",
      answer:
        "Select your State and LGA below to locate your official ward and polling unit, or open /polling-units to search directly by INEC PU code (SS-LL-WW-PPP) or school/community name.",
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "2027 Elections by State", path: "/elections" },
          ]),
          buildDatasetJsonLd({
            name: "Nigeria 2027 Elections State & LGA Directory",
            description:
              "Structured directory of all 36 Nigerian States, FCT Abuja, 774 LGAs, 8,809 Wards, and 176,846 official INEC polling units.",
            path: "/elections",
            keywords: [
              "Nigeria 2027 election directory",
              "36 States + FCT INEC polling units",
              "774 Local Government Areas Nigeria",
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
        <span className="font-bold text-vt-white">2027 Elections by State</span>
      </nav>

      <header className="border-b border-vt-frame pb-6">
        <span className="vt-mono-label text-vt-green">
          2027 FEDERATION DELIMITATION HUB
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-wide text-vt-white sm:text-5xl">
          2027 NIGERIAN ELECTIONS BY STATE &amp; LGA
        </h1>
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          Explore every Nigerian State and FCT Abuja across all six geopolitical zones. Each state
          and Local Government directory links official INEC wards and polling units to live
          citizen coverage, 2027 candidacies, and SHA-256 verifiable evidence records.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/polling-units" className="vt-btn-primary inline-flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span>Find &amp; Adopt Your Polling Unit</span>
          </Link>
          <Link href="/guides" className="vt-btn-secondary inline-flex items-center gap-2">
            <Compass className="h-4 w-4" />
            <span>Read 2027 Voter &amp; EC8A Guides</span>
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
            datasetLabel="states, local government areas, wards, and polling-unit counts"
            compact
          />
        </div>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-4">
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-secondary">States + FCT</p>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {states.length}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-secondary">Local Governments</p>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {totalLgas.toLocaleString()}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-secondary">Registration Wards</p>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {totalWards.toLocaleString()}
          </p>
        </div>
        <div className="rounded-tile border border-vt-frame bg-white p-5">
          <p className="vt-mono-label text-vt-green">Official Polling Units</p>
          <p className="mt-2 font-display text-3xl text-vt-green tabular-nums">
            {totalPus.toLocaleString()}
          </p>
        </div>
      </section>

      <div className="mt-10 space-y-10">
        {Array.from(zonesMap.entries()).map(([zone, zoneStates]) => (
          <section key={zone}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vt-frame pb-2">
              <h2 className="font-sans text-2xl font-bold text-vt-white">{zone}</h2>
              <span className="vt-mono-label text-vt-secondary">
                {zoneStates.length} States
              </span>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {zoneStates.map((st) => {
                const stateSlug = getStateSlug(st.name);
                return (
                  <Link
                    key={st.id}
                    href={`/elections/${stateSlug}`}
                    className="group rounded-tile border border-vt-frame bg-white p-5 shadow-sm transition-colors hover:border-vt-green"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-[1.3px] text-vt-green">
                        INEC CODE {st.inecCode}
                      </span>
                      <ArrowRight className="h-4 w-4 text-vt-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-vt-green" />
                    </div>
                    <h3 className="mt-2 font-sans text-xl font-bold text-vt-white group-hover:text-vt-hover">
                      {getStateDisplayName(st.name)}
                    </h3>
                    <p className="mt-1 text-xs text-vt-secondary">
                      Capital: {st.capital}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3 border-t border-vt-frame pt-3 font-mono text-[11px] uppercase tracking-[1.2px] text-vt-muted tabular-nums">
                      <span>{st.officialLgaCount} LGAs</span>
                      <span>{st.officialWardCount.toLocaleString()} Wards</span>
                      <span className="font-bold text-vt-white">
                        {st.officialPuCount.toLocaleString()} PUs
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-12 rounded-feature border border-vt-frame bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-vt-green">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="vt-mono-label text-vt-green">
            FREQUENTLY ASKED QUESTIONS (NON-PARTISAN CHARTER)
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
