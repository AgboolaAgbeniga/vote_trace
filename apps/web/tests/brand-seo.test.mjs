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

  const faviconPath = path.join(WEB_ROOT, "public/favicon.ico");
  assert.ok(fs.existsSync(faviconPath), "public/favicon.ico must exist");
  const icoBuf = fs.readFileSync(faviconPath);
  assert.equal(icoBuf.readUInt16LE(0), 0, "ICO reserved bytes must be 0");
  assert.equal(icoBuf.readUInt16LE(2), 1, "ICO type must be 1");
  assert.equal(icoBuf.readUInt16LE(4), 3, "favicon.ico must embed 16, 32, and 48px icons");
  assert.ok(icoBuf.includes(Buffer.from([0x89, 0x50, 0x4e, 0x47])), "favicon.ico must embed PNG frames");

  for (const [rel, expectedSize, requireTransparent] of [
    ["public/icons/icon-32.png", 32, true],
    ["public/icons/icon-48.png", 48, true],
    ["public/icons/icon-96.png", 96, true],
    ["public/apple-icon.png", 180, false],
    ["public/icons/icon-192.png", 192, true],
    ["public/icons/icon-512.png", 512, true],
    ["public/icons/icon-maskable-512.png", 512, false],
  ]) {
    const p = path.join(WEB_ROOT, rel);
    assert.ok(fs.existsSync(p), `Missing brand icon ${rel}`);
    const m = await sharp(p).metadata();
    assert.equal(m.width, expectedSize);
    assert.equal(m.height, expectedSize);
    if (requireTransparent) {
      assert.equal(m.hasAlpha, true, `${rel} must have transparent alpha channel`);
      const { data } = await sharp(p).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      assert.equal(data[3], 0, `${rel} corner pixel must be fully transparent (no background color/border)`);
    }
  }

  const iconSvg = fs.readFileSync(path.join(WEB_ROOT, "src/app/icon.svg"), "utf-8");
  assert.ok(iconSvg.includes("<svg") && iconSvg.includes("#008751"));
  assert.equal(iconSvg.includes("<rect"), false, "src/app/icon.svg must not have a background or border rect");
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
  assert.ok(layoutSrc.includes("/favicon.ico"));
  assert.ok(layoutSrc.includes("/icons/icon-48.png"));
  assert.ok(layoutSrc.includes("/icons/icon-96.png"));
  assert.ok(layoutSrc.includes("/icons/icon-192.png"));
  assert.ok(layoutSrc.includes("summary_large_image"));
  assert.ok(layoutSrc.includes("buildOrganizationJsonLd"));
  assert.ok(layoutSrc.includes("buildWebsiteJsonLd"));

  const headerSrc = fs.readFileSync(path.join(WEB_ROOT, "src/components/site-header.tsx"), "utf-8");
  assert.ok(headerSrc.includes("VoteTraceLogo"));

  const manifestSrc = fs.readFileSync(path.join(WEB_ROOT, "src/app/manifest.ts"), "utf-8");
  assert.ok(manifestSrc.includes("/icons/icon-192.png"));
  assert.ok(manifestSrc.includes("/icons/icon-512.png"));
});


test("Task #20A: all 22 official INEC political party logos exist as WebP assets with manifest provenance and PartyLogoBadge wiring", async () => {
  const manifestPath = path.join(WEB_ROOT, "public/parties/manifest.json");
  assert.ok(fs.existsSync(manifestPath), "public/parties/manifest.json must exist");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
  assert.equal(manifest.count, 22, "Must have all 22 official INEC political party logos");

  for (const entry of manifest.parties) {
    const filePath = path.join(WEB_ROOT, "public", entry.publicPath);
    assert.ok(fs.existsSync(filePath), `Missing party logo ${entry.publicPath}`);
    assert.match(entry.sha256, /^[a-f0-9]{64}$/);
    const meta = await sharp(filePath).metadata();
    assert.equal(meta.width, 160);
    assert.equal(meta.height, 160);
  }

  for (const rel of [
    "src/components/party-logo-badge.tsx",
    "src/components/parties-view.tsx",
    "src/components/candidates-view.tsx",
    "src/components/submit-wizard-client.tsx",
  ]) {
    const content = fs.readFileSync(path.join(WEB_ROOT, rel), "utf-8");
    assert.ok(content.includes("PartyLogoBadge"), `${rel} must use PartyLogoBadge`);
    assert.ok(!content.includes("\u2014"), `${rel} must contain zero em-dashes`);
  }
});
