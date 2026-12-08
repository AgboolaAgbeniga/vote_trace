import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | VoteTrace Nigeria",
  description:
    "Terms of Service, strict political neutrality rules, evidence preservation policy, and acceptable use standards for VoteTrace Nigeria.",
};

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-10 sm:px-6 lg:px-12 lg:py-16">
      <div className="border-b border-vt-frame pb-6">
        <span className="vt-mono-label text-vt-green">
          CIVIC GOVERNANCE · TERMS OF USE
        </span>
        <h1 className="mt-2 font-display text-[36px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[52px] lg:text-[60px]">
          TERMS OF SERVICE
        </h1>
        <p className="mt-3 font-mono text-xs uppercase tracking-[1.4px] text-vt-secondary">
          EFFECTIVE DATE: DECEMBER 6, 2026 | PLATFORM: VOTETRACE NIGERIA (HTTPS://VOTETRACE.NG)
        </p>
      </div>

      <div className="mt-8 space-y-8 font-sans text-base leading-relaxed text-vt-muted">
        <section className="rounded-tile border border-vt-frame bg-vt-canvas p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-green">
            1. INDEPENDENT CIVIC MANDATE &amp; NO WINNER DECLARATIONS
          </h2>
          <p className="mt-3">
            VoteTrace Nigeria is an independent, non-partisan citizen election transparency
            platform and is <strong className="text-vt-white">not affiliated with</strong>{" "}
            the Independent National Electoral Commission (INEC Nigeria) or any political
            party. VoteTrace Nigeria{" "}
            <strong className="text-vt-white">never projects, calls, or declares election winners</strong>.
            Only INEC Nigeria holds constitutional authority to collate and declare official
            election results.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            2. SEPARATION OF CITIZEN EVIDENCE &amp; OFFICIAL INEC RECORDS
          </h2>
          <p>
            Every figure published on VoteTrace Nigeria is explicitly labeled by source:
            citizen-submitted polling-unit tallies and Form EC8A photographs are maintained
            separately from official INEC published records and collation sheets (EC8B to
            EC8E). Discrepancy reports highlight factual numerical differences for
            independent human scrutiny and never constitute legal findings of fraud.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            3. IMMUTABLE EVIDENCE &amp; AUDIT PRESERVATION
          </h2>
          <p>
            By confirming a result submission on VoteTrace Nigeria, you acknowledge that:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Original uploaded documents and confirmed tallies are sealed with cryptographic{" "}
              <code className="text-vt-green">SHA-256</code> digests and preserved
              immutably in tamper-evident archival storage for public accountability.
            </li>
            <li>
              Conflicting submissions from multiple observers at the same polling unit are
              never silently deleted; all competing evidence clusters remain transparently
              documented alongside independent human review records.
            </li>
            <li>
              Every administrative moderation action, legal hold, or public-access
              restriction is permanently recorded in our hash-chained audit log.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            4. ACCEPTABLE USE &amp; ANTI-MANIPULATION
          </h2>
          <p>You agree not to use VoteTrace Nigeria to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Intentionally submit fabricated, altered, or falsified polling-unit result
              sheets or coordinate spam attacks against the verification queue.
            </li>
            <li>
              Upload content containing illegal material, malware, or personally identifiable
              information intended to harass or intimidate voters or election officials.
            </li>
            <li>
              Bypass authentication, rate limits, or security controls, or attempt
              unauthorized access to private administrative endpoints.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            5. ACCESS RESTRICTIONS, LEGAL HOLDS &amp; GOVERNING LAW
          </h2>
          <p>
            Where required by a valid court order or to protect personal safety and privacy,
            VoteTrace Nigeria may restrict public preview access to a specific document while
            preserving the underlying cryptographic record under archival legal hold. These
            Terms are governed by the laws of the Federal Republic of Nigeria, including the
            Electoral Act 2022, Evidence Act (Section 84), and Nigeria Data Protection Act
            2023.
          </p>
        </section>

        <section className="rounded-tile border border-vt-frame bg-vt-slate/30 p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            6. CONTACT
          </h2>
          <p className="mt-2">
            Questions regarding these Terms of Service or official legal notices may be sent
            to{" "}
            <a
              href="mailto:admin@votetrace.ng"
              className="text-vt-green underline hover:text-vt-hover"
            >
              admin@votetrace.ng
            </a>
            . Please also review our{" "}
            <Link href="/privacy" className="text-vt-green underline hover:text-vt-hover">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
