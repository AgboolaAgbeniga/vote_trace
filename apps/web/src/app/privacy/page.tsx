import type { Metadata } from "next";
import Link from "next/link";
import { LegalSummaryBanner } from "@/components/legal-summary-banner";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Official Privacy Policy for VoteTrace Nigeria (https://votetrace.ng): Google OAuth 2.0 data usage, Limited Use compliance, NDPA 2023 safeguards, retention schedule, and account deletion rights.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-10 sm:px-6 lg:px-12 lg:py-16">
      <LegalSummaryBanner kind="privacy" />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-ledger border border-vt-frame bg-vt-slate/40 px-4 py-3 font-mono text-xs uppercase tracking-[1.2px] text-vt-secondary">
        <span>Application: VoteTrace Nigeria (https://votetrace.ng)</span>
        <span>Effective Date: December 8, 2026</span>
      </div>

      <div className="mt-8 space-y-8 font-sans text-base leading-relaxed text-vt-muted">
        <section className="rounded-tile border border-vt-frame bg-vt-canvas p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-green">
            1. OVERVIEW, APP PURPOSE &amp; ZERO-PII PUBLIC GUARANTEE
          </h2>
          <p className="mt-3">
            <strong className="text-vt-white">VoteTrace Nigeria</strong>{" "}
            (&ldquo;VoteTrace&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;), operating at{" "}
            <strong className="text-vt-white">https://votetrace.ng</strong>, is an
            independent, non-partisan, non-AI civic transparency platform enabling Nigerian
            citizens, accredited election observers, and researchers to document Form EC8A
            polling-unit result sheets, verify cryptographic SHA-256 and Merkle proofs, and
            compare citizen-documented records against official INEC collation publications.
          </p>
          <p className="mt-3">
            Public dashboards, maps, polling-unit directories, candidate lists, and
            discrepancy reports are accessible <strong className="text-vt-white">without creating an account or signing in</strong>.
            When you voluntarily register to submit polling-unit evidence, your name, email
            address, phone number, account identifier, IP address, and GPS coordinates are{" "}
            <strong className="text-vt-white">never displayed</strong> on public polling-unit
            pages, public APIs, partner feeds, or downloadable evidence bundles.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            2. INFORMATION WE COLLECT &amp; GOOGLE OAUTH SCOPES
          </h2>
          <ul className="list-disc space-y-2.5 pl-5">
            <li>
              <strong className="text-vt-white">Google User Data (OAuth 2.0 PKCE):</strong>{" "}
              If you choose &ldquo;Continue with Google&rdquo;, VoteTrace Nigeria requests
              only the basic OpenID Connect authentication scopes:{" "}
              <code className="text-vt-green">openid</code> (unique Google subject ID),{" "}
              <code className="text-vt-green">email</code> (your email address and email
              verification status), and <code className="text-vt-green">profile</code> (your
              display name). We do <strong className="text-vt-white">not</strong> request or
              access sensitive or restricted Google scopes (we never access Gmail, Google
              Drive, Google Calendar, Contacts, YouTube, or Google Photos).
            </li>
            <li>
              <strong className="text-vt-white">Email/Password Account Registration Data:</strong>{" "}
              If you register directly with email, we collect your email address, hashed
              password credentials managed by Supabase Auth, and private display name.
            </li>
            <li>
              <strong className="text-vt-white">Saved Polling-Unit Preferences:</strong> Your
              selected default State, LGA, Ward, and Polling Unit stored privately in your
              profile so you can submit reports accurately on Election Day.
            </li>
            <li>
              <strong className="text-vt-white">Submitted Electoral Evidence:</strong>{" "}
              Manual Form EC8A figures and uploaded result-sheet photographs or PDFs. Public
              preview derivatives are automatically re-encoded into WebP images with camera
              EXIF metadata (device model, serial metadata, and embedded GPS tags) stripped.
            </li>
            <li>
              <strong className="text-vt-white">Optional Supplementary Verification Signals:</strong>{" "}
              Only with your explicit on-screen consent during submission, we may capture
              approximate proximity status to the polling unit (encrypted with{" "}
              <code className="text-vt-green">AES-256-GCM</code> in a restricted private
              database schema) and per-election keyed{" "}
              <code className="text-vt-green">HMAC-SHA256</code> anti-duplication digests.
              Raw IP addresses and raw device identifiers are never stored in plain text.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            3. HOW WE USE GOOGLE USER DATA &amp; LIMITED USE COMPLIANCE
          </h2>
          <p>
            Information obtained through Google OAuth 2.0 is used strictly to: (a)
            authenticate your VoteTrace Nigeria session via OAuth 2.0 PKCE, (b) provision
            your private citizen profile and prevent automated spam submissions, and (c)
            display your personal submission history and verification badges to you alone.
          </p>
          <p className="rounded-ledger border border-vt-green/40 bg-emerald-50/60 p-4 text-sm text-vt-white">
            <strong>Google API Services User Data Policy Compliance:</strong> VoteTrace
            Nigeria&apos;s use and transfer to any other app of information received from
            Google APIs will adhere to the{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-vt-green underline hover:text-vt-hover"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements.
          </p>
          <p>
            We <strong className="text-vt-white">never</strong> sell, rent, advertise
            against, or transfer Google user data or personal contact details to political
            parties, data brokers, or third-party marketers. VoteTrace Nigeria is a{" "}
            <strong className="text-vt-white">strictly non-AI civic platform</strong>: we do
            not use Google APIs or user data to train machine learning or artificial
            intelligence models, nor to generate synthetic or AI-generated imagery of any
            kind, in full compliance with the Google APIs Terms of Service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            4. DATA SHARING, SUB-PROCESSORS &amp; SECURITY SAFEGUARDS
          </h2>
          <p>
            Personal account data is processed exclusively by our core hosting
            infrastructure to deliver the service: encrypted self-hosted PostgreSQL and
            authentication services hosted on OVHcloud, transactional email delivery for
            account confirmation codes (Brevo SMTP), and optional immutable archival
            evidence storage (AWS S3 Object Lock). All data in transit is encrypted via
            HTTPS/TLS, authentication uses HTTP-only SameSite cookies and PKCE, database
            access enforces PostgreSQL Row-Level Security (RLS), and optional GPS telemetry
            is envelope-encrypted with <code className="text-vt-green">AES-256-GCM</code>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            5. DATA RETENTION &amp; AUTOMATED PURGE SCHEDULE (NDPA 2023)
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-vt-white">Unconfirmed Drafts:</strong> Automatically
              purged after <strong className="text-vt-white">30 days</strong> of inactivity.
            </li>
            <li>
              <strong className="text-vt-white">Encrypted GPS &amp; Keyed Anti-Spam Digests:</strong>{" "}
              Automatically purged <strong className="text-vt-white">90 days</strong> after
              the applicable election date, unless preserved under a documented legal hold or
              court order.
            </li>
            <li>
              <strong className="text-vt-white">Google Account &amp; Profile Metadata:</strong>{" "}
              Retained only while your account remains active and deleted within{" "}
              <strong className="text-vt-white">30 days</strong> of an account deletion
              request.
            </li>
            <li>
              <strong className="text-vt-white">Confirmed Anonymized Electoral Evidence:</strong>{" "}
              Confirmed Form EC8A result sheets, cryptographic SHA-256 digests, and
              tamper-evident Merkle audit trails (containing zero reporter PII) are retained
              for <strong className="text-vt-white">7 years</strong> in immutable archival
              storage to support public electoral transparency and admissibility under
              Section 84 of the Nigerian Evidence Act.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            6. REVOKING GOOGLE ACCESS, DELETION &amp; YOUR NDPA 2023 RIGHTS
          </h2>
          <p>
            Under the Nigeria Data Protection Act (NDPA 2023) and Google&apos;s user control
            requirements, you may at any time:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-vt-white">Revoke Google Sign-In Access:</strong> Visit
              your{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-vt-green underline hover:text-vt-hover"
              >
                Google Account Third-Party Connections
              </a>{" "}
              page and remove VoteTrace Nigeria at any time.
            </li>
            <li>
              <strong className="text-vt-white">Access or Update Profile Data:</strong> Edit
              your display name, language preference, or saved polling unit directly in{" "}
              <Link href="/profile" className="text-vt-green underline hover:text-vt-hover">
                /profile
              </Link>
              .
            </li>
            <li>
              <strong className="text-vt-white">Request Account &amp; Google Data Deletion:</strong>{" "}
              Email{" "}
              <a
                href="mailto:admin@votetrace.ng?subject=Account%20Data%20Deletion%20Request"
                className="text-vt-green underline hover:text-vt-hover"
              >
                admin@votetrace.ng
              </a>{" "}
              from your registered email address. We will erase your personal profile,
              email, phone number, and Google OAuth linkage within 30 calendar days while
              preserving already-confirmed, anonymized public Form EC8A records without
              personal attribution.
            </li>
          </ul>
        </section>

        <section className="rounded-tile border border-vt-frame bg-vt-slate/30 p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            7. DATA PROTECTION CONTACT
          </h2>
          <p className="mt-2">
            For privacy inquiries, Google OAuth verification correspondence, NDPA 2023
            data-subject requests, or legal-hold notices, contact our Data Protection
            Officer at{" "}
            <a
              href="mailto:admin@votetrace.ng"
              className="text-vt-green underline hover:text-vt-hover"
            >
              admin@votetrace.ng
            </a>
            . You may also review our{" "}
            <Link href="/terms" className="text-vt-green underline hover:text-vt-hover">
              Terms of Service
            </Link>{" "}
            and live{" "}
            <Link href="/integrity" className="text-vt-green underline hover:text-vt-hover">
              Cryptographic Integrity Center
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
