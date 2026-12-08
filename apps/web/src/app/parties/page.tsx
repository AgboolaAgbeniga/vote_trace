import { electoralRepo } from "@/lib/electoral-repo";
import { StatusPill } from "@/components/status-pill";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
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
      <div className="border-b border-vt-frame pb-8">
        <span className="vt-mono-label text-vt-green">
          MODULE A.1 · NON-PARTISAN PARTY REGISTER
        </span>
        <h1 className="mt-2 font-display text-[36px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[54px] lg:text-[68px]">
          REGISTERED POLITICAL PARTIES ({parties.length})
        </h1>
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          Official directory of political parties recognized by the Independent
          National Electoral Commission (INEC). Per VoteTrace neutrality rules,
          every party is rendered with identical monochrome/national-green
          framing and zero partisan color bias.
        </p>
      </div>

      <div className="mt-6">
        <InecAttributionBanner
          datasetLabel="registered political-party records"
          sourceUrl="https://www.inecnigeria.org/parties"
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {parties.map((party) => (
          <article
            key={party.id}
            className="flex flex-col justify-between rounded-tile border border-vt-frame bg-white p-5 sm:p-6 shadow-sm transition-colors duration-150 hover:border-vt-green"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                {/* Neutral Monogram Emblem Frame */}
                <div className="flex h-12 w-12 items-center justify-center rounded-nested border border-vt-frame bg-vt-slate font-mono text-sm font-bold uppercase tracking-[1.2px] text-vt-white">
                  {party.acronym}
                </div>
                <StatusPill
                  variant="CORROBORATED_EVIDENCE"
                  customLabel={party.registrationStatus}
                />
              </div>

              <h2 className="mt-4 font-sans text-xl font-bold leading-snug text-vt-white">
                {party.name}
              </h2>

              {party.historicalNotes && (
                <p className="mt-2 font-sans text-sm leading-relaxed text-vt-secondary">
                  {party.historicalNotes}
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-vt-frame pt-4 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary tabular-nums">
              <span>EST. {party.foundedYear ?? "N/A"}</span>
              <span>HQ: {party.headquarters ?? "ABUJA"}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
