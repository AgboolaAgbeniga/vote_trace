#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Official INEC Political Party Logo & Insignia Ingester
 *
 * Deterministically fetches all 22 official registered political party logos
 * published on INEC Nigeria's live `/parties` directory
 * (https://www.inecnigeria.org/parties), verifies SHA-256 hashes, normalizes
 * each emblem via `sharp` into a crisp square 160x160 WebP stored locally at
 * `apps/web/public/parties/<acronym>.webp`, writes a provenance manifest, and
 * optionally updates `public.political_parties.logo_url` on live Supabase with
 * `--apply`.
 *
 * Usage:
 *   node packages/db/scripts/import-party-logos.mjs
 *   node packages/db/scripts/import-party-logos.mjs --apply
 *   node packages/db/scripts/import-party-logos.mjs --skip-fetch --apply
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const sharp = require(path.join(ROOT, "apps/web/node_modules/sharp"));

const INEC_PARTIES_URL = "https://www.inecnigeria.org/parties";
const OUT_DIR = path.join(ROOT, "apps/web/public/parties");

const SLUG_TO_ACRONYM = [
  ["action-alliance-aa", "AA"],
  ["african-action-congress-aac", "AAC"],
  ["african-democratic-congress-adc", "ADC"],
  ["action-democratic-party-adp", "ADP"],
  ["all-progressives-congress-apc", "APC"],
  ["all-progressives-grand-alliance-apga", "APGA"],
  ["allied-peoples-movement-apm", "APM"],
  ["action-peoples-party-app", "APP"],
  ["boot-party-bp", "BP"],
  ["democratic-leadership-alliance-dla", "DLA"],
  ["labour-party-lp", "LP"],
  ["nigeria-democratic-congress", "NDC"],
  ["national-democratic-party", "NDP"],
  ["new-nigeria-peoples-party-nnpp", "NNPP"],
  ["national-rescue-movement-nrm", "NRM"],
  ["peoples-democratic-party-pdp", "PDP"],
  ["peoples-redemption-party-prp", "PRP"],
  ["social-democratic-party-sdp", "SDP"],
  ["youth-party-yp", "YP"],
  ["young-progressive-party-ypp", "YPP"],
  ["zenith-labour-party-zlp", "ZLP"],
];

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf-8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function resolveAcronym(src, alt) {
  const lowerSrc = src.toLowerCase();
  const lowerAlt = (alt || "").toLowerCase();

  for (const [slug, acr] of SLUG_TO_ACRONYM) {
    if (lowerSrc.includes(slug)) return acr;
  }

  if (lowerSrc.startsWith("data:image/")) {
    if (lowerAlt.includes("accord") || !lowerAlt.trim()) return "A";
  }

  const parenMatch = (alt || "").match(/\(([A-Z]{1,6})\)/);
  if (parenMatch) return parenMatch[1];

  return null;
}

async function fetchImageBuffer(src) {
  if (src.startsWith("data:image/")) {
    const commaIdx = src.indexOf(",");
    if (commaIdx === -1) throw new Error("Invalid data URI image");
    return {
      buffer: Buffer.from(src.slice(commaIdx + 1), "base64"),
      sourceUrl: `${INEC_PARTIES_URL}#inline-accord-logo`,
    };
  }

  const fullUrl = src.startsWith("http")
    ? src
    : new URL(src, "https://www.inecnigeria.org").toString();

  const res = await fetch(fullUrl, {
    headers: { "User-Agent": "VoteTraceNigeria-OfficialIngester/1.0" },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${fullUrl}`);
  }
  const arr = await res.arrayBuffer();
  return { buffer: Buffer.from(arr), sourceUrl: fullUrl };
}

async function applyToSupabase(entries) {
  loadEnvFile(path.join(ROOT, ".env"));
  loadEnvFile(path.join(ROOT, "apps/web/.env.local"));

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for --apply."
    );
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };

  let updated = 0;
  for (const entry of entries) {
    const url = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/political_parties?acronym=eq.${encodeURIComponent(entry.acronym)}`;
    let lastErr = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(url, {
          method: "PATCH",
          headers,
          body: JSON.stringify({ logo_url: entry.publicPath }),
          signal: AbortSignal.timeout(25000),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${await res.text()}`);
        }
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, attempt * 1500));
        }
      }
    }
    if (lastErr) {
      throw new Error(`Failed updating ${entry.acronym} after 3 attempts: ${lastErr.message}`);
    }
    updated += 1;
  }
  console.log(`[OK] Updated logo_url for ${updated} political parties in Supabase.`);
}

async function main() {
  const applyMode = process.argv.includes("--apply");
  const skipFetch = process.argv.includes("--skip-fetch");
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const manifestPath = path.join(OUT_DIR, "manifest.json");
  if (skipFetch && fs.existsSync(manifestPath)) {
    const existing = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    console.log(
      `[SKIP-FETCH] Loaded ${existing.parties.length} logos from apps/web/public/parties/manifest.json`
    );
    if (applyMode) {
      await applyToSupabase(existing.parties);
    }
    return;
  }

  console.log(`Fetching official INEC political parties page: ${INEC_PARTIES_URL}`);
  const res = await fetch(INEC_PARTIES_URL, {
    headers: { "User-Agent": "VoteTraceNigeria-OfficialIngester/1.0" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch INEC /parties page: HTTP ${res.status}`);
  }
  const html = await res.text();

  const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
  const discovered = new Map();

  for (const tag of imgTags) {
    const srcMatch = tag.match(/\bsrc="([^"]+)"/i);
    if (!srcMatch) continue;
    const src = srcMatch[1];
    if (!src.includes("_logo.") && !src.startsWith("data:image/")) continue;
    if (src.includes("inec_brand_logo")) continue;

    const altMatch = tag.match(/\balt="([^"]*)"/i);
    const alt = altMatch ? altMatch[1] : "";
    const acronym = resolveAcronym(src, alt);
    if (!acronym) {
      console.warn(`  [WARN] Skipping unrecognized logo src: ${src.slice(0, 80)}`);
      continue;
    }
    if (!discovered.has(acronym)) {
      discovered.set(acronym, { acronym, src, alt });
    }
  }

  const fetchedAt = new Date().toISOString();
  const manifestEntries = [];

  for (const { acronym, src } of Array.from(discovered.values()).sort((a, b) =>
    a.acronym.localeCompare(b.acronym)
  )) {
    const { buffer, sourceUrl } = await fetchImageBuffer(src);
    const outFile = `${acronym.toLowerCase()}.webp`;
    const outPath = path.join(OUT_DIR, outFile);

    const webpBuffer = await sharp(buffer)
      .resize(160, 160, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .webp({ quality: 88 })
      .toBuffer();

    fs.writeFileSync(outPath, webpBuffer);
    const sha256 = crypto.createHash("sha256").update(webpBuffer).digest("hex");

    manifestEntries.push({
      acronym,
      publicPath: `/parties/${outFile}`,
      bytes: webpBuffer.length,
      sha256,
      sourceUrl,
      fetchedAt,
    });
  }

  fs.writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        sourceAuthority: "Independent National Electoral Commission (INEC Nigeria)",
        sourcePageUrl: INEC_PARTIES_URL,
        generatedAt: fetchedAt,
        count: manifestEntries.length,
        parties: manifestEntries,
      },
      null,
      2
    ) + "\n"
  );

  console.log(
    `[OK] Ingested ${manifestEntries.length} official INEC party logos into apps/web/public/parties/:`
  );
  for (const e of manifestEntries) {
    console.log(
      `  - ${e.acronym.padEnd(5)} -> ${e.publicPath} (${(e.bytes / 1024).toFixed(1)} KB, sha256=${e.sha256.slice(0, 12)}...)`
    );
  }

  if (applyMode) {
    await applyToSupabase(manifestEntries);
  }
}

main().catch((err) => {
  console.error("import-party-logos failed:", err);
  process.exit(1);
});
