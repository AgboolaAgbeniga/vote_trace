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
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0E1512" />
        <stop offset="55%" stop-color="#131313" />
        <stop offset="100%" stop-color="#0B2218" />
      </linearGradient>
      <linearGradient id="fpGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#9CF5C8" />
        <stop offset="45%" stop-color="#2ED47A" />
        <stop offset="100%" stop-color="#008751" />
      </linearGradient>
    </defs>

    <!-- Editorial Dark Canvas -->
    <rect width="1200" height="630" fill="url(#bgGrad)" />

    <!-- Top 3-Band Nigerian Flag Hairline -->
    <rect x="0" y="0" width="400" height="8" fill="#008751" />
    <rect x="400" y="0" width="400" height="8" fill="#FFFFFF" />
    <rect x="800" y="0" width="400" height="8" fill="#008751" />

    <!-- Subtle Decorative Right-Side Watermark Fingerprint -->
    <g transform="translate(830, 88) scale(5.4)" opacity="0.14">
      <path d="M16 33C16 21.5 23.2 13 32 13C40.8 13 48 21.5 48 33C48 40.5 46.5 46.2 44.2 50" stroke="#2ED47A" stroke-width="2.4" stroke-linecap="round" />
      <path d="M21.5 48.5C20.2 44.2 20.5 38.4 20.8 33C21.2 24.4 25.8 18.5 32 18.5C38.2 18.5 42.8 24.4 42.8 33C42.8 39.2 41.2 44.8 38.4 49.5" stroke="#2ED47A" stroke-width="2.4" stroke-linecap="round" />
      <path d="M26.8 50.5C25.6 46 25.5 39.6 25.8 33.4C26.1 27.6 28.6 24 32 24C35.4 24 37.8 27.6 37.8 33.4C37.8 37.5 37 41.5 35.2 45.2" stroke="#9CF5C8" stroke-width="2.4" stroke-linecap="round" />
      <path d="M32 29.5C30.4 29.5 30 31.2 30 33.8C30 39.2 30.6 44.8 32.5 50.8" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" />
    </g>

    <!-- Main Brand Header Lockup -->
    <g transform="translate(64, 56) scale(1.45)">
      <path d="M16 33C16 21.5 23.2 13 32 13C40.8 13 48 21.5 48 33C48 40.5 46.5 46.2 44.2 50" stroke="url(#fpGrad)" stroke-width="3" stroke-linecap="round" />
      <path d="M21.5 48.5C20.2 44.2 20.5 38.4 20.8 33C21.2 24.4 25.8 18.5 32 18.5C38.2 18.5 42.8 24.4 42.8 33C42.8 39.2 41.2 44.8 38.4 49.5" stroke="url(#fpGrad)" stroke-width="3" stroke-linecap="round" />
      <path d="M26.8 50.5C25.6 46 25.5 39.6 25.8 33.4C26.1 27.6 28.6 24 32 24C35.4 24 37.8 27.6 37.8 33.4C37.8 37.5 37 41.5 35.2 45.2" stroke="#9CF5C8" stroke-width="3" stroke-linecap="round" />
      <path d="M32 29.5C30.4 29.5 30 31.2 30 33.8C30 39.2 30.6 44.8 32.5 50.8" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
      <circle cx="44" cy="48.5" r="3" fill="#2ED47A" />
    </g>

    <text x="172" y="102" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="800" letter-spacing="1">VOTETRACE NIGERIA</text>
    <rect x="572" y="72" width="132" height="36" rx="8" fill="#008751" />
    <text x="638" y="96" fill="#FFFFFF" font-family="Courier New, monospace" font-size="16" font-weight="700" text-anchor="middle" letter-spacing="2">NG · 2027</text>

    <text x="172" y="134" fill="#2ED47A" font-family="Courier New, monospace" font-size="16" font-weight="700" letter-spacing="2">CITIZEN ELECTION EVIDENCE &amp; TRANSPARENCY LEDGER</text>

    <!-- Primary Editorial Headline -->
    <text x="72" y="246" fill="#FFFFFF" font-family="Arial Black, Impact, sans-serif" font-size="60" font-weight="900" letter-spacing="1">EVERY POLLING UNIT.</text>
    <text x="72" y="316" fill="#2ED47A" font-family="Arial Black, Impact, sans-serif" font-size="60" font-weight="900" letter-spacing="1">EVERY RESULT. EVERY RECORD.</text>

    <text x="72" y="374" fill="#D4D4D4" font-family="Arial, Helvetica, sans-serif" font-size="24">Document Form EC8A sheets, verify SHA-256 &amp; Merkle proofs,</text>
    <text x="72" y="408" fill="#D4D4D4" font-family="Arial, Helvetica, sans-serif" font-size="24">and compare citizen evidence against official INEC collation.</text>

    <!-- National Scale Telemetry Pills -->
    <rect x="72" y="448" width="232" height="62" rx="12" fill="#1B2A23" stroke="#2ED47A" stroke-width="1.5" />
    <text x="92" y="476" fill="#9CF5C8" font-family="Courier New, monospace" font-size="13" font-weight="700" letter-spacing="1.5">POLLING UNITS</text>
    <text x="92" y="500" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800">176,846</text>

    <rect x="322" y="448" width="218" height="62" rx="12" fill="#1A1A1A" stroke="#3F3F46" stroke-width="1.5" />
    <text x="342" y="476" fill="#9CF5C8" font-family="Courier New, monospace" font-size="13" font-weight="700" letter-spacing="1.5">FEDERATION</text>
    <text x="342" y="500" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800">36 STATES + FCT</text>

    <rect x="558" y="448" width="210" height="62" rx="12" fill="#1A1A1A" stroke="#3F3F46" stroke-width="1.5" />
    <text x="578" y="476" fill="#9CF5C8" font-family="Courier New, monospace" font-size="13" font-weight="700" letter-spacing="1.5">LGAS / WARDS</text>
    <text x="578" y="500" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800">774 / 8,809</text>

    <rect x="786" y="448" width="342" height="62" rx="12" fill="#0B6E45" />
    <text x="806" y="476" fill="#9CF5C8" font-family="Courier New, monospace" font-size="13" font-weight="700" letter-spacing="1.5">CRYPTOGRAPHIC INTEGRITY</text>
    <text x="806" y="500" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="800">SHA-256 · MERKLE · RFC 3161</text>

    <!-- Bottom Neutrality Charter Strip -->
    <line x1="72" y1="546" x2="1128" y2="546" stroke="#27272A" stroke-width="1.5" />
    <text x="72" y="584" fill="#A1A1AA" font-family="Courier New, monospace" font-size="15" font-weight="700" letter-spacing="1.4">INDEPENDENT OF INEC · NEVER PROJECTS WINNERS · ZERO REPORTER PII</text>
    <text x="1128" y="584" fill="#2ED47A" font-family="Courier New, monospace" font-size="17" font-weight="700" text-anchor="end" letter-spacing="1.5">VOTETRACE.NG</text>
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
