import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PartnerBriefingWizard } from "@/components/partner-briefing-wizard";
import { resolvePartnerBriefingSector } from "@/data/partner-briefing-tracks";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Interactive Institutional Partner Briefing (2027 Elections)",
  description:
    "Self-guided 3-minute briefing wizard and 1-page printable executive brief for Nigerian election CSOs, UN & international missions, faith peace desks, legal/media groups, and political parties.",
  path: "/partners/briefing",
  keywords: [
    "votetrace nigeria partner briefing",
    "nigeria 2027 election observer platform",
    "evidence act section 84 election toolkit",
    "non-partisan cso election consortium nigeria",
  ],
});

export default async function PartnerBriefingPage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string }>;
}) {
  const sp = await searchParams;
  const initialSector = resolvePartnerBriefingSector(sp.sector);

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Observers & Partners", path: "/partners" },
          { name: "Interactive Briefing", path: "/partners/briefing" },
        ])}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[1.3px] text-vt-secondary print:hidden"
      >
        <Link href="/" className="hover:text-vt-green">
          Home
        </Link>
        <span>/</span>
        <Link href="/partners" className="hover:text-vt-green">
          Observers &amp; Partners
        </Link>
        <span>/</span>
        <span className="font-bold text-vt-white">Interactive Briefing</span>
      </nav>

      <header className="mb-8 border-b border-vt-frame pb-6 print:hidden">
        <span className="vt-mono-label text-vt-green">
          ASYNC PARTNER ONBOARDING &amp; EXECUTIVE SUMMARY
        </span>
        <h1 className="mt-2 font-display text-3xl tracking-wide text-vt-white sm:text-5xl">
          2027 INSTITUTIONAL PARTNER BRIEFING
        </h1>
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          Review VoteTrace Nigeria&apos;s live 176,846-polling-unit architecture, cryptographic
          safeguards, and non-partisan charter in three minutes at your own pace, save a 1-page
          board PDF, or message our team asynchronously.
        </p>
      </header>

      <PartnerBriefingWizard initialSector={initialSector} />
    </div>
  );
}
