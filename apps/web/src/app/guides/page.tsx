import Link from "next/link";
import { ArrowRight, BookOpen, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { CIVIC_GUIDES } from "@/data/civic-guides";
import { JsonLd } from "@/components/json-ld";
import { buildBreadcrumbJsonLd, buildPageMetadata, WHATSAPP_CHANNEL_URL } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "2027 Nigeria Election Civic Guides, Polling Unit & Form EC8A Explainers",
  description:
    "Clear, non-partisan civic guides explaining how to check your Nigerian polling unit, read INEC Form EC8A, compare IReV results, understand 2027 contests, and verify Evidence Act Section 84 digital proofs.",
  path: "/guides",
  keywords: [
    "Nigeria 2027 election guide",
    "how to check polling unit Nigeria 2027",
    "INEC Form EC8A explained",
    "INEC IReV results verification",
    "Evidence Act Section 84 election proof",
  ],
});

export default function GuidesHubPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "2027 Civic Guides", path: "/guides" },
        ])}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[1.3px] text-vt-secondary"
      >
        <Link href="/" className="hover:text-vt-green">
          Home
        </Link>
        <span>/</span>
        <span className="font-bold text-vt-white">2027 Civic Guides</span>
      </nav>

      <header className="border-b border-vt-frame pb-6">
        <span className="vt-mono-label text-vt-green">
          CIVIC LITERACY &amp; EVIDENCE DOCUMENTATION
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-wide text-vt-white sm:text-5xl">
          2027 NIGERIA ELECTION CIVIC GUIDES
        </h1>
        <p className="mt-3 max-w-3xl font-sans text-base leading-relaxed text-vt-muted">
          Practical, strictly non-partisan guides helping Nigerian voters, citizen monitors,
          journalists, and observers prepare for the 2027 General Elections across all 176,846
          polling units.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/onboarding" className="vt-btn-primary inline-flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span>Adopt Your Polling Unit</span>
          </Link>
          <Link href="/elections" className="vt-btn-secondary inline-flex items-center gap-2">
            <span>Browse 36 States + FCT &amp; 774 LGAs</span>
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
      </header>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {CIVIC_GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group flex flex-col justify-between rounded-feature border border-vt-frame bg-white p-6 shadow-sm transition-colors hover:border-vt-green"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-green">
                  <BookOpen className="h-3.5 w-3.5" />
                  {guide.category}
                </span>
                <span className="font-mono text-[11px] uppercase text-vt-secondary">
                  {guide.readMinutes} min read
                </span>
              </div>
              <h2 className="mt-3 font-sans text-2xl font-bold leading-snug text-vt-white group-hover:text-vt-hover">
                {guide.title}
              </h2>
              <p className="mt-2.5 font-sans text-sm leading-relaxed text-vt-muted">
                {guide.description}
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-vt-frame pt-4 font-mono text-xs font-bold uppercase tracking-[1.3px] text-vt-green">
              <span>Read Complete Guide ({guide.faqs.length} FAQs)</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-10 rounded-feature border border-vt-frame bg-vt-slate/40 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-vt-green">
              <ShieldCheck className="h-5 w-5" />
              <span className="vt-mono-label text-vt-green">OPEN PUBLIC ACCESS</span>
            </div>
            <h2 className="mt-2 font-sans text-2xl font-bold text-vt-white">
              Ready to adopt your polling unit before Election Day?
            </h2>
            <p className="mt-2 text-sm text-vt-muted">
              Locate your exact polling unit among Nigeria&apos;s 176,846 units and join citizens
              verifying publicly announced Form EC8A results.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/onboarding" className="vt-btn-primary inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>Adopt Your Polling Unit</span>
            </Link>
            <Link href="/integrity" className="vt-btn-secondary">
              Offline SHA-256 Verifier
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
        </div>
      </section>
    </div>
  );
}
