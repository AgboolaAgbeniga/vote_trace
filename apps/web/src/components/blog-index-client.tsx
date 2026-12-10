"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import { BLOG_CATEGORIES, type BlogCategory, type BlogPost } from "@/data/blog-posts";

interface BlogIndexClientProps {
  posts: BlogPost[];
}

export function BlogIndexClient({ posts }: BlogIndexClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | BlogCategory>("ALL");
  const [query, setQuery] = useState("");

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "ALL" && post.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        post.title,
        post.description,
        post.category,
        ...post.keywords,
        ...post.keyTakeaways,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [posts, selectedCategory, query]);

  return (
    <div className="mt-8 space-y-6">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-feature border border-vt-frame bg-vt-slate/50 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter articles by category">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            aria-pressed={selectedCategory === "ALL"}
            className={`rounded-ledger border px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[1.2px] transition-colors ${
              selectedCategory === "ALL"
                ? "border-vt-green bg-vt-green text-white"
                : "border-vt-frame bg-white text-vt-white hover:border-vt-green"
            }`}
          >
            All ({posts.length})
          </button>
          {BLOG_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            const count = posts.filter((p) => p.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={active}
                className={`rounded-ledger border px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[1.2px] transition-colors ${
                  active
                    ? "border-vt-green bg-vt-green text-white"
                    : "border-vt-frame bg-white text-vt-white hover:border-vt-green"
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vt-secondary"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topic, law, BVAS, EC8A..."
            aria-label="Search blog articles"
            className="vt-input w-full pl-9 text-sm"
          />
        </div>
      </div>

      {/* Results Grid */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-feature border border-vt-frame bg-white p-8 text-center">
          <p className="font-sans text-base font-semibold text-vt-white">
            No articles match your current filter.
          </p>
          <p className="mt-1 font-sans text-sm text-vt-secondary">
            Try clearing your search keyword or selecting All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("ALL");
              setQuery("");
            }}
            className="vt-btn-secondary mt-4 font-mono text-xs uppercase"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-feature border border-vt-frame bg-white p-6 shadow-sm transition-colors hover:border-vt-green"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[1.3px] text-vt-green">
                    <BookOpen className="h-3.5 w-3.5" />
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-vt-secondary">
                    <Clock className="h-3 w-3" />
                    {post.readMinutes} min read
                  </span>
                </div>
                <h2 className="mt-3 font-sans text-2xl font-bold leading-snug text-vt-white group-hover:text-vt-hover">
                  {post.title}
                </h2>
                <p className="mt-2.5 font-sans text-sm leading-relaxed text-vt-muted">
                  {post.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {post.keywords.slice(0, 3).map((kw) => (
                    <span
                      key={kw}
                      className="rounded-ledger border border-vt-frame bg-vt-slate/50 px-2 py-0.5 font-mono text-[10px] uppercase text-vt-secondary"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-vt-frame pt-4 font-mono text-xs font-bold uppercase tracking-[1.3px] text-vt-green">
                <span>
                  Updated {post.updatedAt} | {post.faqs.length} FAQs
                </span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
