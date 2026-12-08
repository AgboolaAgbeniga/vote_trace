import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | VoteTrace Nigeria",
  description:
    "How VoteTrace Nigeria collects, protects, encrypts, and purges citizen account and optional verification data under the Nigeria Data Protection Act (NDPA 2023).",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-10 sm:px-6 lg:px-12 lg:py-16">
      <div className="border-b border-vt-frame pb-6">
        <span className="vt-mono-label text-vt-green">
          NDPA 2023 · PRIVACY &amp; DATA PROTECTION
        </span>
        <h1 className="mt-2 font-display text-[36px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[52px] lg:text-[60px]">
          PRIVACY POLICY
        </h1>
        <p className="mt-3 font-mono text-xs uppercase tracking-[1.4px] text-vt-secondary">
          EFFECTIVE DATE: DECEMBER 6, 2026 | PLATFORM: VOTETRACE NIGERIA (HTTPS://VOTETRACE.NG)
        </p>
      </div>

      <div className="mt-8 space-y-8 font-sans text-base leading-relaxed text-vt-muted">
        <section className="rounded-tile border border-vt-frame bg-vt-canvas p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-green">
            1. OVERVIEW &amp; ZERO-PII PUBLIC GUARANTEE
          </h2>
          <p className="mt-3">
            VoteTrace Nigeria (&ldquo;VoteTrace&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;) is an
            independent, non-partisan civic transparency platform for citizen election result
            documentation and official INEC collation reconciliation. Protecting citizen
            reporters is a core design mandate: your name, email address, phone number,
            account identifier, IP address, and GPS coordinates are{" "}
            <strong className="text-vt-white">never displayed</strong> on public polling-unit
            pages, public APIs, or downloadable evidence bundles.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            2. INFORMATION WE COLLECT
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-vt-white">Account Registration Data:</strong> When you
              register with Email/Password, Phone OTP, or{" "}
              <strong className="text-vt-white">Google Sign-In (OAuth 2.0 PKCE)</strong>, we
              receive only the standard OpenID Connect profile fields you authorize
              (<code className="text-vt-green">openid</code>,{" "}
              <code className="text-vt-green">email</code>, and{" "}
              <code className="text-vt-green">profile</code> display name) to authenticate
              your account and prevent automated spam submissions.
            </li>
            <li>
              <strong className="text-vt-white">Saved Polling-Unit Preferences:</strong> Your
              selected default State, LGA, Ward, and Polling Unit stored privately in your
              account so you can submit reports rapidly on Election Day.
            </li>
            <li>
              <strong className="text-vt-white">Submitted Electoral Evidence:</strong>{" "}
              Manual Form EC8A figures and uploaded result-sheet photographs or PDFs. Public
              preview derivatives are automatically re-encoded into WebP images with camera
              EXIF metadata (device model, embedded GPS tags) stripped.
            </li>
            <li>
              <strong className="text-vt-white">Optional Supplementary Verification Signals:</strong>{" "}
              Only with your explicit on-screen consent, we may capture approximate proximity
              status to the polling unit (encrypted with <code className="text-vt-green">AES-256-GCM</code>{" "}
              in a restricted private database schema) and per-election keyed{" "}
              <code className="text-vt-green">HMAC-SHA256</code> anti-duplication digests.
              Raw IP addresses and raw device identifiers are never stored in plain text.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            3. HOW WE USE GOOGLE USER DATA &amp; ACCOUNT INFORMATION
          </h2>
          <p>
            Information obtained through Google OAuth 2.0 is used strictly to authenticate
            your VoteTrace Nigeria session, provision your private citizen profile, and
            display your verification status to you alone. We do not sell, rent, advertise
            against, or share Google user data or personal contact details with political
            parties, third-party marketers, or data brokers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            4. DATA RETENTION &amp; AUTOMATED PURGE SCHEDULE (NDPA 2023)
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
              <strong className="text-vt-white">Confirmed Electoral Evidence &amp; Audit Logs:</strong>{" "}
              Confirmed Form EC8A submissions, cryptographic SHA-256 digests, and
              tamper-evident Merkle audit trails are retained for{" "}
              <strong className="text-vt-white">7 years</strong> in immutable archival
              storage to support public electoral transparency and admissibility under
              Section 84 of the Nigerian Evidence Act.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            5. YOUR RIGHTS UNDER THE NIGERIA DATA PROTECTION ACT (NDPA 2023)
          </h2>
          <p>
            You have the right to access your account data, correct your private display name
            or saved polling unit in{" "}
            <Link href="/profile" className="text-vt-green underline hover:text-vt-hover">
              /profile
            </Link>
            , withdraw optional GPS consent at any time, and request account deactivation.
            Note that already-confirmed, anonymized public polling-unit result sheets and
            hash-chained audit records remain preserved for public-interest electoral
            integrity without exposing your personal identity.
          </p>
        </section>

        <section className="rounded-tile border border-vt-frame bg-vt-slate/30 p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white">
            6. DATA PROTECTION CONTACT
          </h2>
          <p className="mt-2">
            For privacy inquiries, NDPA 2023 data-subject requests, or legal-hold notices,
            contact our Data Protection Officer at{" "}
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
