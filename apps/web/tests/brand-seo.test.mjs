import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import sharp from "sharp";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");
const WEB_ROOT = path.join(REPO_ROOT, "apps/web");

test("Brand & SEO: Index Fingerprint icon suite and WhatsApp-safe (<250KB) 1200x630 OG image exist", async () => {
  const ogPath = path.join(WEB_ROOT, "public/og/votetrace-default.jpg");
  assert.ok(fs.existsSync(ogPath), "public/og/votetrace-default.jpg must exist");
  const stat = fs.statSync(ogPath);
  assert.ok(
    stat.size > 10_000 && stat.size < 250 * 1024,
    `OG image size (${stat.size} bytes) must be < 250KB for WhatsApp link previews`
  );

  const meta = await sharp(ogPath).metadata();
  assert.equal(meta.width, 1200);
  assert.equal(meta.height, 630);

  for (const [rel, expectedSize] of [
    ["public/icons/icon-32.png", 32],
    ["public/apple-icon.png", 180],
    ["public/icons/icon-192.png", 192],
    ["public/icons/icon-512.png", 512],
    ["public/icons/icon-maskable-512.png", 512],
  ]) {
    const p = path.join(WEB_ROOT, rel);
    assert.ok(fs.existsSync(p), `Missing brand icon ${rel}`);
    const m = await sharp(p).metadata();
    assert.equal(m.width, expectedSize);
    assert.equal(m.height, expectedSize);
  }

  const iconSvg = fs.readFileSync(path.join(WEB_ROOT, "src/app/icon.svg"), "utf-8");
  assert.ok(iconSvg.includes("<svg") && iconSvg.includes("#2ED47A"));
});

test("Brand & SEO: layout.tsx, robots.ts, sitemap.ts, dynamic OG routes, and VoteTraceLogo are wired cleanly with zero em-dashes", () => {
  const requiredFiles = [
    "src/components/votetrace-logo.tsx",
    "src/components/json-ld.tsx",
    "src/lib/seo.ts",
    "src/lib/og-card.tsx",
    "src/app/robots.ts",
    "src/app/sitemap.ts",
    "src/app/submissions/[slug]/opengraph-image.tsx",
    "src/app/results/polling-unit/[id]/opengraph-image.tsx",
    "src/app/discrepancies/[id]/opengraph-image.tsx",
  ];
  for (const rel of requiredFiles) {
    const full = path.join(WEB_ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing Brand/SEO file ${rel}`);
    const content = fs.readFileSync(full, "utf-8");
    assert.ok(!content.includes("\u2014"), `${rel} must contain zero em-dashes`);
  }

  const layoutSrc = fs.readFileSync(path.join(WEB_ROOT, "src/app/layout.tsx"), "utf-8");
  assert.ok(layoutSrc.includes("metadataBase"));
  assert.ok(layoutSrc.includes("summary_large_image"));
  assert.ok(layoutSrc.includes("buildOrganizationJsonLd"));
  assert.ok(layoutSrc.includes("buildWebsiteJsonLd"));

  const headerSrc = fs.readFileSync(path.join(WEB_ROOT, "src/components/site-header.tsx"), "utf-8");
  assert.ok(headerSrc.includes("VoteTraceLogo"));

  const manifestSrc = fs.readFileSync(path.join(WEB_ROOT, "src/app/manifest.ts"), "utf-8");
  assert.ok(manifestSrc.includes("/icons/icon-192.png"));
  assert.ok(manifestSrc.includes("/icons/icon-512.png"));
});
