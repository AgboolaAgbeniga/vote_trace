import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ListChecks,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { BLOG_POSTS, getBlogPostBySlug } from "@/data/blog-posts";
import { JsonLd } from "@/components/json-ld";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  SITE_URL,
  WHATSAPP_CHANNEL_URL,
} from "@/lib/seo";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };

  return buildPageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
  });
}

export default async function CivicBlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const articleUrl = `${SITE_URL}/blog/${post.slug}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${post.title} - Read the non-partisan VoteTrace Nigeria guide: ${articleUrl}`
  )}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    post.title
  )}&url=${encodeURIComponent(articleUrl)}`;

  const otherPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1024px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "2027 Civic Blog", path: "/blog" },
            { name: post.shortTitle, path: `/blog/${post.slug}` },
          ]),
          buildBlogPostingJsonLd({
            headline: post.title,
            description: post.description,
            path: `/blog/${post.slug}`,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            authorName: post.author,
            articleSection: post.category,
            keywords: post.keywords,
          }),
          buildFaqJsonLd(post.faqs),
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
        <Link href="/blog" className="hover:text-vt-green">
          2027 Civic Blog
        </Link>
        <span>/</span>
        <span className="font-bold text-vt-white">{post.shortTitle}</span>
      </nav>

      <article className="space-y-8">
        <header className="border-b border-vt-frame pb-6">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[1.3px] text-vt-green">
            <span>{post.category}</span>
            <span>&middot;</span>
            <span className="text-vt-secondary">{post.readMinutes} min read</span>
            <span>&middot;</span>
            <span className="text-vt-secondary">Published {post.publishedAt}</span>
            <span>&middot;</span>
            <span className="text-vt-secondary">Updated {post.updatedAt}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl leading-tight tracking-wide text-vt-white sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 font-sans text-base leading-relaxed text-vt-muted">
            {post.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="font-mono text-xs uppercase tracking-[1.2px] text-vt-secondary">
              By {post.author}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-vt-secondary">
                <Share2 className="h-3.5 w-3.5" />
                Share:
              </span>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-ledger border border-vt-frame bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase text-vt-green hover:border-vt-green"
              >
                WhatsApp
              </a>
              <a
                href={xShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-ledger border border-vt-frame bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase text-vt-white hover:border-vt-green"
              >
                Share on X
              </a>
            </div>
          </div>
        </header>

        {/* Key Takeaways Box */}
        <aside
          aria-label="Key Takeaways"
          className="rounded-feature border border-vt-green/30 bg-vt-mint-tint/35 p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 text-vt-green">
            <ListChecks className="h-5 w-5" />
            <h2 className="vt-mono-label text-vt-green">KEY TAKEAWAYS</h2>
          </div>
          <ul className="mt-3 space-y-2.5">
            {post.keyTakeaways.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-vt-white">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* In-Article Table of Contents */}
        <nav
          aria-label="Article sections"
          className="rounded-tile border border-vt-frame bg-vt-slate/40 p-4 sm:p-5"
        >
          <p className="vt-mono-label text-vt-secondary">IN THIS BRIEFING</p>
          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {post.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="font-sans text-sm font-semibold text-vt-green hover:underline"
                >
                  {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Article Sections */}
        <div className="space-y-8">
          {post.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-feature border border-vt-frame bg-white p-6 shadow-sm sm:p-7"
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
                Search all 176,846 polling units across 36 States + FCT, verify SHA-256 evidence,
                and log incidents or Form EC8A sheets openly.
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
            {post.relatedLinks.map((rl) => (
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
            {post.faqs.map((faq) => (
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

        {/* Related Blog Briefings */}
        <section className="border-t border-vt-frame pt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="vt-mono-label text-vt-green">MORE FROM THE 2027 CIVIC BLOG</h2>
            <Link
              href="/blog"
              className="font-mono text-xs font-bold uppercase text-vt-green hover:underline"
            >
              View All Articles
            </Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {otherPosts.map((other) => (
              <Link
                key={other.slug}
                href={`/blog/${other.slug}`}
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
