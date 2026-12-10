import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { CIVIC_GUIDES, getCivicGuideBySlug } from "@/data/civic-guides";
import { JsonLd } from "@/components/json-ld";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  WHATSAPP_CHANNEL_URL,
} from "@/lib/seo";

export function generateStaticParams() {
  return CIVIC_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getCivicGuideBySlug(slug);
  if (!guide) return { title: "Guide Not Found" };

  return buildPageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    keywords: guide.keywords,
  });
}

export default async function CivicGuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getCivicGuideBySlug(slug);
  if (!guide) notFound();

  const otherGuides = CIVIC_GUIDES.filter((g) => g.slug !== guide.slug);

  return (
    <div className="mx-auto max-w-[1024px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "2027 Civic Guides", path: "/guides" },
            { name: guide.shortTitle, path: `/guides/${guide.slug}` },
          ]),
          buildArticleJsonLd({
            headline: guide.title,
            description: guide.description,
            path: `/guides/${guide.slug}`,
            datePublished: guide.publishedAt,
            dateModified: guide.updatedAt,
            keywords: guide.keywords,
          }),
          buildFaqJsonLd(guide.faqs),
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
        <Link href="/guides" className="hover:text-vt-green">
          2027 Civic Guides
        </Link>
        <span>/</span>
        <span className="font-bold text-vt-white">{guide.shortTitle}</span>
      </nav>

      <article className="space-y-8">
        <header className="border-b border-vt-frame pb-6">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[1.3px] text-vt-green">
            <span>{guide.category}</span>
            <span>&middot;</span>
            <span className="text-vt-secondary">{guide.readMinutes} min read</span>
            <span>&middot;</span>
            <span className="text-vt-secondary">Updated {guide.updatedAt}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl leading-tight tracking-wide text-vt-white sm:text-5xl">
            {guide.title}
          </h1>
          <p className="mt-4 font-sans text-base leading-relaxed text-vt-muted">
            {guide.description}
          </p>
        </header>

        <div className="space-y-8">
          {guide.sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-feature border border-vt-frame bg-white p-6 shadow-sm sm:p-7"
            >
              <h2 className="font-sans text-2xl font-bold text-vt-white">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 font-sans text-[15px] leading-relaxed text-vt-muted">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 space-y-2.5 border-t border-vt-frame pt-4">
                  {section.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-vt-white">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Conversion CTA Card */}
        <section className="rounded-feature border-2 border-vt-green/30 bg-vt-mint-tint/40 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="vt-mono-label text-vt-green">TAKE CIVIC ACTION FOR 2027</p>
              <h2 className="mt-1 font-sans text-2xl font-bold text-vt-white">
                Find &amp; Adopt Your Polling Unit on VoteTrace Nigeria
              </h2>
              <p className="mt-1 text-sm text-vt-muted">
                Every polling unit across Nigeria&apos;s 36 States + FCT counts toward transparent
                verification.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/polling-units"
                className="vt-btn-primary inline-flex items-center gap-2"
              >
                <MapPin className="h-4 w-4" />
                <span>Adopt Your Polling Unit</span>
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
          <div className="mt-4 flex flex-wrap gap-2 border-t border-vt-green/20 pt-4">
            {guide.relatedLinks.map((rl) => (
              <Link
                key={rl.href}
                href={rl.href}
                className="inline-flex items-center gap-1 rounded-ledger border border-vt-frame bg-white px-3 py-1.5 font-mono text-xs font-bold uppercase text-vt-green hover:border-vt-green"
              >
                <span>{rl.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </section>

        {/* Visible FAQ matching FAQPage JSON-LD */}
        <section className="rounded-feature border border-vt-frame bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-vt-green">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="vt-mono-label text-vt-green">FREQUENTLY ASKED QUESTIONS</h2>
          </div>
          <div className="mt-5 space-y-4">
            {guide.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-ledger border border-vt-frame bg-vt-slate/40 p-4"
              >
                <h3 className="font-sans text-base font-bold text-vt-white">
                  {faq.question}
                </h3>
                <p className="mt-1.5 font-sans text-sm leading-relaxed text-vt-muted">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Other Guides */}
        <section className="border-t border-vt-frame pt-6">
          <h2 className="vt-mono-label text-vt-green">MORE 2027 ELECTION GUIDES</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {otherGuides.map((other) => (
              <Link
                key={other.slug}
                href={`/guides/${other.slug}`}
                className="rounded-tile border border-vt-frame bg-white p-4 transition-colors hover:border-vt-green"
              >
                <span className="font-mono text-[10px] uppercase tracking-[1.3px] text-vt-green">
                  {other.category}
                </span>
                <p className="mt-1 font-sans text-sm font-bold text-vt-white hover:text-vt-green">
                  {other.title}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
