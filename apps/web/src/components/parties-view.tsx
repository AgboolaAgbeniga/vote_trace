"use client";

import type { PoliticalParty } from "@votetrace/shared";
import { PartyLogoBadge } from "@/components/party-logo-badge";
import { StatusPill } from "@/components/status-pill";
import { useLocale } from "@/lib/locale-context";

export function PartiesView({ parties }: { parties: PoliticalParty[] }) {
  const { t } = useLocale();

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {parties.map((party) => (
        <article
          key={party.id}
          className="flex flex-col justify-between rounded-tile border border-vt-frame bg-white p-5 sm:p-6 shadow-sm transition-colors duration-150 hover:border-vt-green"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PartyLogoBadge
                  acronym={party.acronym}
                  name={party.name}
                  logoUrl={party.logoUrl}
                  size="lg"
                />
                <span className="rounded-ledger bg-[#111827] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-[1.4px] text-white">
                  {party.acronym}
                </span>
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
            <span>
              {t.partiesEst} {party.foundedYear ?? "N/A"}
            </span>
            <span>
              {t.partiesHq} {party.headquarters ?? "ABUJA"}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
