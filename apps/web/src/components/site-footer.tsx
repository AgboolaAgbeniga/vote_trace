import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { VoteTraceLogo } from "@/components/votetrace-logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-vt-frame bg-vt-slate/60">
      <div className="mx-auto max-w-[1280px] px-4 py-12 pb-[max(3rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link href="/" className="inline-flex items-center group">
              <VoteTraceLogo variant="horizontal" size="sm" showBadge={false} />
            </Link>
            <p className="mt-3 max-w-xl font-sans text-sm leading-relaxed text-vt-secondary">
              Independent, non-partisan citizen election result documentation,
              cryptographic evidence preservation, and official INEC collation
              reconciliation infrastructure for the 2027 Nigerian General
              Elections.
            </p>
            <p className="mt-4 rounded-ledger border border-vt-frame bg-white px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-muted">
              NEUTRALITY MANDATE: VOTETRACE NEVER PROJECTS OR DECLARES ELECTION
              WINNERS. EVERY RECORD IS PRESERVED FOR PUBLIC SCRUTINY.
            </p>
            <p className="mt-3 font-sans text-xs leading-relaxed text-vt-secondary">
              Official electoral data credit: All polling-unit directories,
              registered political-party listings, and published 2023/2027
              candidate records are sourced from the{" "}
              <a
                href="https://www.inecnigeria.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-vt-green underline hover:text-vt-hover"
              >
                Independent National Electoral Commission (INEC Nigeria)
              </a>
              . VoteTrace Nigeria is an independent civic platform, not
              affiliated with INEC.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="vt-mono-label text-vt-green">
              ELECTORAL INFRASTRUCTURE
            </h2>
            <ul className="mt-4 space-y-2.5 font-mono text-xs uppercase tracking-[1.4px]">
              <li>
                <Link href="/polling-units" className="vt-link">
                  POLLING UNIT REGISTER
                </Link>
              </li>
              <li>
                <Link href="/parties" className="vt-link">
                  REGISTERED PARTIES
                </Link>
              </li>
              <li>
                <Link href="/candidates" className="vt-link">
                  VERSIONED CANDIDACIES
                </Link>
              </li>
              <li>
                <Link href="/integrity" className="vt-link text-vt-green">
                  CRYPTOGRAPHIC INTEGRITY &amp; NDPA
                </Link>
              </li>
              <li>
                <Link href="/ops" className="vt-link">
                  COMMAND CENTRE (/OPS)
                </Link>
              </li>
              <li>
                <Link href="/api/v1/health" className="vt-link">
                  /API/V1/HEALTH PROBE
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="vt-mono-label text-vt-green">SYSTEM STATUS</h2>
            <div className="mt-4 space-y-2 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary">
              <p className="text-vt-white">PHASES 1 TO 9: LIVE ON SUPABASE</p>
              <p>SOURCE AUTHORITY: INEC NIGERIA</p>
              <p>STATES + FCT: 37 · LGAS: 774</p>
              <p>WARDS: 8,809 · PUS: 176,846</p>
              <div className="pt-2">
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-vt-frame pt-6 font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary sm:flex-row sm:items-center">
          <span>EVERY POLLING UNIT · EVERY RESULT · EVERY RECORD</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="vt-link text-vt-white hover:text-vt-green">
              PRIVACY POLICY
            </Link>
            <Link href="/terms" className="vt-link text-vt-white hover:text-vt-green">
              TERMS OF SERVICE
            </Link>
            <span>2027 NIGERIAN GENERAL ELECTIONS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
