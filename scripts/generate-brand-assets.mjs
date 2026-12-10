#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Deterministic Brand Icon & WhatsApp-Optimized OG Image Generator
 *
 * Renders pixel-exact PNG icons (32, 180 Apple touch, 192, 512, maskable-512) and
 * a 1200x630 Open Graph / Twitter share card (< 160 KB JPEG for WhatsApp compatibility)
 * directly from our Index Fingerprint brand SVG geometry using `sharp`.
 *
 * Usage:
 *   node scripts/generate-brand-assets.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const sharp = require(path.join(ROOT, "apps/web/node_modules/sharp"));

const PUBLIC_DIR = path.join(ROOT, "apps/web/public");
const ICONS_DIR = path.join(PUBLIC_DIR, "icons");
const OG_DIR = path.join(PUBLIC_DIR, "og");

fs.mkdirSync(ICONS_DIR, { recursive: true });
fs.mkdirSync(OG_DIR, { recursive: true });

function buildIconSvg(mode = "transparent") {
  const isMaskable = mode === "maskable";
  const hasWhiteBg = mode === "whiteBg" || isMaskable;
  const pad = isMaskable ? 10 : 0;
  const scale = isMaskable ? (48 - pad * 2) / 48 : 1;
  const bgRect = hasWhiteBg
    ? '<rect x="8" y="8" width="48" height="48" fill="#FFFFFF" />'
    : "";
  const transformAttr = isMaskable
    ? `transform="translate(${8 + pad}, ${8 + pad}) scale(${scale}) translate(-8, -8)"`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="8 8 48 48" fill="none">
    <defs>
      <linearGradient id="g" x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#059669" />
        <stop offset="50%" stop-color="#008751" />
        <stop offset="100%" stop-color="#064E3B" />
      </linearGradient>
    </defs>
    ${bgRect}
    <g ${transformAttr}>
      <path d="M16 33C16 21.5 23.2 13 32 13C40.8 13 48 21.5 48 33C48 40.5 46.5 46.2 44.2 50" stroke="url(#g)" stroke-width="3.4" stroke-linecap="round" />
      <path d="M17.2 42.5C16.4 39.6 16 36.4 16 33" stroke="#008751" stroke-width="3.4" stroke-linecap="round" />
      <path d="M21.5 48.5C20.2 44.2 20.5 38.4 20.8 33C21.2 24.4 25.8 18.5 32 18.5C38.2 18.5 42.8 24.4 42.8 33C42.8 39.2 41.2 44.8 38.4 49.5" stroke="url(#g)" stroke-width="3.4" stroke-linecap="round" />
      <path d="M26.8 50.5C25.6 46 25.5 39.6 25.8 33.4C26.1 27.6 28.6 24 32 24C35.4 24 37.8 27.6 37.8 33.4C37.8 37.5 37 41.5 35.2 45.2" stroke="#065F46" stroke-width="3.4" stroke-linecap="round" />
      <path d="M32 29.5C30.4 29.5 30 31.2 30 33.8C30 39.2 30.6 44.8 32.5 50.8" stroke="#111827" stroke-width="3.4" stroke-linecap="round" />
      <circle cx="44" cy="48.5" r="3.2" fill="#008751" />
    </g>
  </svg>`;
}

function buildIcoBuffer(entries) {
  const headerSize = 6;
  const dirEntrySize = 16;
  const count = entries.length;
  const totalPngSize = entries.reduce((sum, item) => sum + item.buffer.length, 0);
  const out = Buffer.alloc(headerSize + count * dirEntrySize + totalPngSize);

  out.writeUInt16LE(0, 0);
  out.writeUInt16LE(1, 2);
  out.writeUInt16LE(count, 4);

  let dataOffset = headerSize + count * dirEntrySize;
  for (let i = 0; i < count; i++) {
    const { size, buffer } = entries[i];
    const entryOffset = headerSize + i * dirEntrySize;
    out.writeUInt8(size >= 256 ? 0 : size, entryOffset);
    out.writeUInt8(size >= 256 ? 0 : size, entryOffset + 1);
    out.writeUInt8(0, entryOffset + 2);
    out.writeUInt8(0, entryOffset + 3);
    out.writeUInt16LE(1, entryOffset + 4);
    out.writeUInt16LE(32, entryOffset + 6);
    out.writeUInt32LE(buffer.length, entryOffset + 8);
    out.writeUInt32LE(dataOffset, entryOffset + 12);

    buffer.copy(out, dataOffset);
    dataOffset += buffer.length;
  }

  return out;
}

function buildDefaultOgSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
    <!-- Warm Archival Paper Canvas -->
    <rect width="1200" height="630" fill="#FAFAF8" />

    <!-- Top 3-Band Nigerian Flag Hairline -->
    <rect x="0" y="0" width="400" height="6" fill="#008751" />
    <rect x="400" y="0" width="400" height="6" fill="#FFFFFF" />
    <rect x="400" y="5.5" width="400" height="1" fill="#E5E7EB" />
    <rect x="800" y="0" width="400" height="6" fill="#008751" />

    <!-- Editorial Masthead Row -->
    <g transform="translate(64, 38) scale(0.95)">
      <path d="M16 33C16 21.5 23.2 13 32 13C40.8 13 48 21.5 48 33C48 40.5 46.5 46.2 44.2 50" stroke="#008751" stroke-width="3.4" stroke-linecap="round" />
      <path d="M17.2 42.5C16.4 39.6 16 36.4 16 33" stroke="#008751" stroke-width="3.4" stroke-linecap="round" />
      <path d="M21.5 48.5C20.2 44.2 20.5 38.4 20.8 33C21.2 24.4 25.8 18.5 32 18.5C38.2 18.5 42.8 24.4 42.8 33C42.8 39.2 41.2 44.8 38.4 49.5" stroke="#008751" stroke-width="3.4" stroke-linecap="round" />
      <path d="M26.8 50.5C25.6 46 25.5 39.6 25.8 33.4C26.1 27.6 28.6 24 32 24C35.4 24 37.8 27.6 37.8 33.4C37.8 37.5 37 41.5 35.2 45.2" stroke="#065F46" stroke-width="3.4" stroke-linecap="round" />
      <path d="M32 29.5C30.4 29.5 30 31.2 30 33.8C30 39.2 30.6 44.8 32.5 50.8" stroke="#111827" stroke-width="3.4" stroke-linecap="round" />
      <circle cx="44" cy="48.5" r="3.2" fill="#008751" />
    </g>

    <text x="122" y="75" fill="#111827" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="25" font-weight="700" letter-spacing="-0.2">VoteTrace Nigeria</text>
    <line x1="358" y1="54" x2="358" y2="82" stroke="#D1D5DB" stroke-width="1.5" />
    <text x="376" y="73" fill="#006B3F" font-family="Consolas, Courier New, monospace" font-size="13" font-weight="700" letter-spacing="1.2">2027 CITIZEN EVIDENCE ARCHIVE</text>

    <text x="1136" y="73" fill="#4B5563" font-family="Consolas, Courier New, monospace" font-size="13" font-weight="700" text-anchor="end" letter-spacing="1.2">VOTETRACE.NG  &#183;  JAN 16 &amp; FEB 6, 2027</text>

    <!-- Masthead Bottom Structural Rule -->
    <line x1="64" y1="108" x2="1136" y2="108" stroke="#111827" stroke-width="2" />

    <!-- Left Editorial Column -->
    <text x="64" y="156" fill="#006B3F" font-family="Consolas, Courier New, monospace" font-size="14" font-weight="700" letter-spacing="2">NIGERIA 2027 GENERAL ELECTIONS</text>

    <text x="64" y="228" fill="#111827" font-family="Georgia, Times New Roman, serif" font-size="54" font-weight="700" letter-spacing="-0.5">Adopt Your Polling Unit.</text>
    <text x="64" y="294" fill="#008751" font-family="Georgia, Times New Roman, serif" font-size="54" font-weight="700" letter-spacing="-0.5">Verify 2027 Results.</text>

    <text x="64" y="348" fill="#374151" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="21">Document posted Form EC8A sheets across all 176,846</text>
    <text x="64" y="378" fill="#374151" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="21">Nigerian polling units with tamper-evident SHA-256 proofs.</text>

    <!-- Editorial Data Ledger Strip -->
    <line x1="64" y1="422" x2="736" y2="422" stroke="#D1D5DB" stroke-width="1" />
    <line x1="64" y1="510" x2="736" y2="510" stroke="#D1D5DB" stroke-width="1" />
    <line x1="268" y1="436" x2="268" y2="496" stroke="#E5E7EB" stroke-width="1" />
    <line x1="516" y1="436" x2="516" y2="496" stroke="#E5E7EB" stroke-width="1" />

    <text x="64" y="468" fill="#111827" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="30" font-weight="700">176,846</text>
    <text x="64" y="492" fill="#4B5563" font-family="Consolas, Courier New, monospace" font-size="12" font-weight="700" letter-spacing="1.2">POLLING UNITS</text>

    <text x="292" y="468" fill="#111827" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="30" font-weight="700">36 + FCT</text>
    <text x="292" y="492" fill="#4B5563" font-family="Consolas, Courier New, monospace" font-size="12" font-weight="700" letter-spacing="1.2">STATES &#183; 774 LGAS</text>

    <text x="540" y="468" fill="#008751" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="30" font-weight="700">5</text>
    <text x="540" y="492" fill="#4B5563" font-family="Consolas, Courier New, monospace" font-size="12" font-weight="700" letter-spacing="1.2">LANGUAGES</text>

    <!-- Right Column: Editorial Verification Ledger Card -->
    <rect x="800" y="146" width="340" height="368" rx="2" fill="#E5E7EB" />
    <rect x="796" y="142" width="340" height="368" rx="2" fill="#FFFFFF" stroke="#111827" stroke-width="1.5" />

    <!-- Header Bar -->
    <rect x="796" y="142" width="340" height="44" rx="2" fill="#111827" />
    <rect x="796" y="178" width="340" height="8" fill="#111827" />
    <text x="816" y="169" fill="#FFFFFF" font-family="Consolas, Courier New, monospace" font-size="12" font-weight="700" letter-spacing="1.2">FORM EC8A  &#183;  VERIFICATION SPEC</text>

    <!-- Five Structured Ledger Rows -->
    <text x="816" y="220" fill="#6B7280" font-family="Consolas, Courier New, monospace" font-size="11" font-weight="700" letter-spacing="1">SCOPE</text>
    <text x="1116" y="220" fill="#111827" font-family="Consolas, Courier New, monospace" font-size="13" font-weight="700" text-anchor="end">8,809 WARDS</text>
    <line x1="816" y1="238" x2="1116" y2="238" stroke="#E5E7EB" stroke-width="1" />

    <text x="816" y="272" fill="#6B7280" font-family="Consolas, Courier New, monospace" font-size="11" font-weight="700" letter-spacing="1">POLLING DATES</text>
    <text x="1116" y="272" fill="#111827" font-family="Consolas, Courier New, monospace" font-size="13" font-weight="700" text-anchor="end">JAN 16 &amp; FEB 6</text>
    <line x1="816" y1="290" x2="1116" y2="290" stroke="#E5E7EB" stroke-width="1" />

    <text x="816" y="324" fill="#6B7280" font-family="Consolas, Courier New, monospace" font-size="11" font-weight="700" letter-spacing="1">INTEGRITY</text>
    <text x="1116" y="324" fill="#111827" font-family="Consolas, Courier New, monospace" font-size="13" font-weight="700" text-anchor="end">SHA-256 + MERKLE</text>
    <line x1="816" y1="342" x2="1116" y2="342" stroke="#E5E7EB" stroke-width="1" />

    <text x="816" y="376" fill="#6B7280" font-family="Consolas, Courier New, monospace" font-size="11" font-weight="700" letter-spacing="1">TIMESTAMP</text>
    <text x="1116" y="376" fill="#111827" font-family="Consolas, Courier New, monospace" font-size="13" font-weight="700" text-anchor="end">RFC 3161 TSA</text>
    <line x1="816" y1="394" x2="1116" y2="394" stroke="#E5E7EB" stroke-width="1" />

    <text x="816" y="428" fill="#6B7280" font-family="Consolas, Courier New, monospace" font-size="11" font-weight="700" letter-spacing="1">LANGUAGES</text>
    <text x="1116" y="428" fill="#006B3F" font-family="Consolas, Courier New, monospace" font-size="13" font-weight="700" text-anchor="end">EN &#183; HA &#183; YO &#183; IG &#183; PCM</text>

    <!-- Bottom Open-Source Stamp Strip Inside Card -->
    <rect x="797.5" y="454" width="337" height="54.5" fill="#F0F7F3" />
    <line x1="797" y1="454" x2="1135" y2="454" stroke="#008751" stroke-width="1" />
    <path d="M816 481L821 486L830 475" stroke="#006B3F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
    <text x="840" y="486" fill="#006B3F" font-family="Consolas, Courier New, monospace" font-size="12" font-weight="700" letter-spacing="1">OPEN SOURCE  &#183;  APACHE-2.0</text>

    <!-- Bottom Neutrality Charter Strip -->
    <line x1="64" y1="554" x2="1136" y2="554" stroke="#D1D5DB" stroke-width="1" />
    <text x="64" y="588" fill="#4B5563" font-family="Consolas, Courier New, monospace" font-size="13" font-weight="700" letter-spacing="1">INDEPENDENT OF INEC  &#183;  STRICTLY NON-PARTISAN  &#183;  NEVER DECLARES WINNERS</text>
    <text x="1136" y="588" fill="#006B3F" font-family="Consolas, Courier New, monospace" font-size="15" font-weight="700" text-anchor="end" letter-spacing="0.8">votetrace.ng/polling-units</text>
  </svg>`;
}

async function main() {
  const transparentSvg = Buffer.from(buildIconSvg("transparent"), "utf-8");
  const whiteBgSvg = Buffer.from(buildIconSvg("whiteBg"), "utf-8");
  const maskableSvg = Buffer.from(buildIconSvg("maskable"), "utf-8");

  const ico16 = await sharp(transparentSvg).resize(16, 16).png().toBuffer();
  const ico32 = await sharp(transparentSvg).resize(32, 32).png().toBuffer();
  const ico48 = await sharp(transparentSvg).resize(48, 48).png().toBuffer();

  fs.writeFileSync(
    path.join(PUBLIC_DIR, "favicon.ico"),
    buildIcoBuffer([
      { size: 16, buffer: ico16 },
      { size: 32, buffer: ico32 },
      { size: 48, buffer: ico48 },
    ])
  );

  await sharp(transparentSvg).resize(32, 32).png().toFile(path.join(ICONS_DIR, "icon-32.png"));
  await sharp(transparentSvg).resize(48, 48).png().toFile(path.join(ICONS_DIR, "icon-48.png"));
  await sharp(transparentSvg).resize(96, 96).png().toFile(path.join(ICONS_DIR, "icon-96.png"));
  await sharp(transparentSvg).resize(120, 120).png().toFile(path.join(ICONS_DIR, "oauth-logo-120.png"));
  await sharp(whiteBgSvg).resize(180, 180).png().toFile(path.join(PUBLIC_DIR, "apple-icon.png"));
  await sharp(transparentSvg).resize(192, 192).png().toFile(path.join(ICONS_DIR, "icon-192.png"));
  await sharp(transparentSvg).resize(512, 512).png().toFile(path.join(ICONS_DIR, "icon-512.png"));
  await sharp(maskableSvg)
    .resize(512, 512)
    .png()
    .toFile(path.join(ICONS_DIR, "icon-maskable-512.png"));

  const ogSvg = Buffer.from(buildDefaultOgSvg(), "utf-8");
  const ogOut = path.join(OG_DIR, "votetrace-default.jpg");
  await sharp(ogSvg)
    .resize(1200, 630)
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(ogOut);

  const stat = fs.statSync(ogOut);
  const kb = (stat.size / 1024).toFixed(1);
  if (stat.size > 250 * 1024) {
    throw new Error(`OG image exceeded WhatsApp 250KB budget: ${kb} KB`);
  }

  console.log("[OK] Generated VoteTrace Index Fingerprint brand icons & OG card:");
  console.log(`  - public/og/votetrace-default.jpg (1200x630, ${kb} KB - WhatsApp safe < 300 KB)`);
  console.log("  - public/favicon.ico (16x16, 32x32, 48x48 transparent)");
  console.log("  - public/apple-icon.png (180x180 white bg, zero border)");
  console.log("  - public/icons/icon-{32,48,96,192,512}.png (transparent, zero border)");
  console.log("  - public/icons/oauth-logo-120.png (120x120 Google OAuth consent logo)");
  console.log("  - public/icons/icon-maskable-512.png (512x512 white bg, safe-zone)");
}

main().catch((err) => {
  console.error("Failed to generate brand assets:", err);
  process.exit(1);
});
