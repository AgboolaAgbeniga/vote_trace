import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { BLOG_CATEGORIES, BLOG_POSTS, getBlogPostBySlug } from "../src/data/blog-posts.ts";
import { CIVIC_GUIDES, getCivicGuideBySlug } from "../src/data/civic-guides.ts";
import { CORE_SEO_KEYWORDS } from "../src/lib/seo.ts";
import {
  findLgaBySlug,
  findPartyBySlug,
  findStateBySlug,
  getStateDisplayName,
  getStateSlug,
  slugifySegment,
} from "../src/lib/seo-slugs.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");

test("Programmatic SEO: slugification and state/LGA/party resolution handle special characters cleanly", () => {
  assert.equal(slugifySegment("Cross River"), "cross-river");
  assert.equal(slugifySegment("Obio/Akpor"), "obio-akpor");
  assert.equal(slugifySegment("Eti Osa"), "eti-osa");

  assert.equal(getStateSlug("FCT"), "fct-abuja");
  assert.equal(getStateDisplayName("FCT"), "FCT Abuja");
  assert.equal(getStateDisplayName("Lagos"), "Lagos State");

  const sampleStates = [
    { id: 24, name: "Lagos" },
    { id: 9, name: "Cross River" },
    { id: 37, name: "FCT" },
  ];
  assert.equal(findStateBySlug(sampleStates, "fct-abuja")?.id, 37);
  assert.equal(findStateBySlug(sampleStates, "abuja")?.id, 37);
  assert.equal(findStateBySlug(sampleStates, "cross-river")?.id, 9);

  const sampleLgas = [
    { id: 101, name: "Obio/Akpor" },
    { id: 102, name: "Alimosho" },
  ];
  assert.equal(findLgaBySlug(sampleLgas, "obio-akpor")?.id, 101);
  assert.equal(findLgaBySlug(sampleLgas, "alimosho")?.id, 102);

  const sampleParties = [
    { id: 1, acronym: "APC" },
    { id: 2, acronym: "YPP" },
  ];
  assert.equal(findPartyBySlug(sampleParties, "apc")?.id, 1);
  assert.equal(findPartyBySlug(sampleParties, "YPP")?.id, 2);
});

test("Programmatic SEO: all 9 evergreen 2027 civic guides have FAQs, sections, and zero em-dashes", () => {
  assert.equal(CIVIC_GUIDES.length, 9);
  const seen = new Set();

  for (const guide of CIVIC_GUIDES) {
    assert.ok(!seen.has(guide.slug), `Duplicate guide slug: ${guide.slug}`);
    seen.add(guide.slug);
    assert.equal(getCivicGuideBySlug(guide.slug)?.title, guide.title);
    assert.ok(guide.sections.length >= 2, `Guide ${guide.slug} needs >= 2 sections`);
    assert.ok(guide.faqs.length >= 3, `Guide ${guide.slug} needs >= 3 FAQs`);
    assert.ok(guide.keywords.length >= 3, `Guide ${guide.slug} needs >= 3 keywords`);

    const blob = JSON.stringify(guide);
    assert.equal(blob.includes("\u2014"), false, `Guide ${guide.slug} must contain zero em-dashes`);
    assert.equal(blob.includes("&mdash;"), false, `Guide ${guide.slug} must contain zero &mdash;`);
  }

  for (const slug of [
    "nigeria-2027-election-dates-timetable-voting-hours",
    "pvc-collection-bvas-accreditation-nigeria-2027",
    "nigeria-2027-election-tracking-platforms-compared",
    "nigeria-2027-election-guide-hausa-yoruba-igbo-pidgin",
  ]) {
    assert.ok(getCivicGuideBySlug(slug), `Missing required 2027 keyword guide: ${slug}`);
  }

  assert.ok(CORE_SEO_KEYWORDS.some((k) => k.includes("sakamakon zaben Najeriya 2027")));
  assert.ok(CORE_SEO_KEYWORDS.some((k) => k.includes("esi idibo Naijiria 2027")));
  assert.ok(CORE_SEO_KEYWORDS.some((k) => k.includes("nsonaazu ntuli aka Naijiria 2027")));
});

test("Programmatic SEO: new hub routes, JSON-LD builders, and expanded sitemap exist with zero em-dashes", () => {
  const requiredFiles = [
    "src/lib/seo-slugs.ts",
    "src/lib/seo.ts",
    "src/data/civic-guides.ts",
    "src/app/elections/page.tsx",
    "src/app/elections/[stateSlug]/page.tsx",
    "src/app/elections/[stateSlug]/[lgaSlug]/page.tsx",
    "src/app/parties/[acronym]/page.tsx",
    "src/app/guides/page.tsx",
    "src/app/guides/[slug]/page.tsx",
    "src/data/blog-posts.ts",
    "src/components/blog-index-client.tsx",
    "src/app/blog/page.tsx",
    "src/app/blog/[slug]/page.tsx",
    "src/app/blog/rss.xml/route.ts",
    "src/app/sitemap.ts",
    "src/components/parties-view.tsx",
    "src/components/site-footer.tsx",
    "src/components/site-header.tsx",
  ];

  for (const rel of requiredFiles) {
    const full = path.join(WEB_ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing programmatic SEO file: ${rel}`);
    const content = fs.readFileSync(full, "utf8");
    assert.equal(content.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
    assert.equal(content.includes("&mdash;"), false, `${rel} must contain zero &mdash;`);
  }

  const sitemapSrc = fs.readFileSync(path.join(WEB_ROOT, "src/app/sitemap.ts"), "utf8");
  assert.match(sitemapSrc, /\/elections/);
  assert.match(sitemapSrc, /\/guides/);
  assert.match(sitemapSrc, /\/blog/);
  assert.match(sitemapSrc, /\/parties\//);
  assert.match(sitemapSrc, /getLocalGovernmentsLive/);
});

test("Civic Blog catalog covers 8 articles across all categories with zero em-dashes", () => {
  assert.equal(BLOG_POSTS.length, 8);
  const seenSlugs = new Set();
  const categoriesCovered = new Set();

  for (const post of BLOG_POSTS) {
    assert.ok(!seenSlugs.has(post.slug), `Duplicate blog slug: ${post.slug}`);
    seenSlugs.add(post.slug);
    assert.equal(getBlogPostBySlug(post.slug)?.title, post.title);
    assert.ok(post.keyTakeaways.length >= 3, `Post ${post.slug} needs >= 3 keyTakeaways`);
    assert.ok(post.sections.length >= 3, `Post ${post.slug} needs >= 3 sections`);
    for (const section of post.sections) {
      assert.ok(section.id.length > 0, `Post ${post.slug} section needs an id anchor`);
    }
    assert.ok(post.faqs.length >= 3, `Post ${post.slug} needs >= 3 FAQs`);
    assert.ok(post.keywords.length >= 5, `Post ${post.slug} needs >= 5 keywords`);
    assert.ok(post.relatedLinks.length >= 2, `Post ${post.slug} needs >= 2 relatedLinks`);
    categoriesCovered.add(post.category);

    const blob = JSON.stringify(post);
    assert.equal(blob.includes("\u2014"), false, `Post ${post.slug} must contain zero em-dashes`);
    assert.equal(blob.includes("&mdash;"), false, `Post ${post.slug} must contain zero &mdash;`);
  }

  for (const cat of BLOG_CATEGORIES) {
    assert.ok(categoriesCovered.has(cat), `Category ${cat} should have at least 1 article`);
  }

  const layoutSrc = fs.readFileSync(path.join(WEB_ROOT, "src/app/layout.tsx"), "utf8");
  assert.match(layoutSrc, /\/blog\/rss\.xml/);

  const seoSrc = fs.readFileSync(path.join(WEB_ROOT, "src/lib/seo.ts"), "utf8");
  assert.match(seoSrc, /buildBlogPostingJsonLd/);
});
