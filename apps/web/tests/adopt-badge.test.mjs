import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");

function readWebFile(relPath) {
  return fs.readFileSync(path.join(WEB_ROOT, relPath), "utf8");
}

test("Adopt Polling Unit Badge: public /adopt/[code] routes, OG/Twitter images, and share card exist with zero em-dashes and zero PII", () => {
  const requiredFiles = [
    "src/app/adopt/[code]/page.tsx",
    "src/app/adopt/[code]/opengraph-image.tsx",
    "src/app/adopt/[code]/twitter-image.tsx",
    "src/components/adopted-pu-badge-card.tsx",
  ];

  for (const rel of requiredFiles) {
    const full = path.join(WEB_ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing adopt badge file: ${rel}`);
    const src = readWebFile(rel);
    assert.equal(src.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
    assert.equal(src.includes("&mdash;"), false, `${rel} must contain zero &mdash;`);
  }

  const badgeCardSrc = readWebFile("src/components/adopted-pu-badge-card.tsx");
  assert.equal(/displayName|email|phone|userId/.test(badgeCardSrc), false, "Badge card must contain strictly zero PII fields");
  assert.match(badgeCardSrc, /\/opengraph-image/);
  assert.match(badgeCardSrc, /https:\/\/twitter\.com\/intent\/tweet/);
  assert.match(badgeCardSrc, /https:\/\/wa\.me\/\?text=/);
  assert.match(badgeCardSrc, /COPY SHARE LINK/);

  const ogSrc = readWebFile("src/app/adopt/[code]/opengraph-image.tsx");
  assert.equal(/displayName|email|phone|userId/.test(ogSrc), false, "Dynamic OG badge image must contain zero PII fields");
  assert.match(ogSrc, /I Adopted My Polling Unit for 2027/);
  assert.match(ogSrc, /ZERO REPORTER PII/);

  const pageSrc = readWebFile("src/app/adopt/[code]/page.tsx");
  assert.match(pageSrc, /AdoptedPuBadgeCard/);
  assert.match(pageSrc, /WHATSAPP_CHANNEL_URL/);

  const profileClientSrc = readWebFile("src/components/profile-client.tsx");
  assert.match(profileClientSrc, /AdoptedPuBadgeCard/);
  assert.match(profileClientSrc, /showJustAdoptedBanner=\{justAdopted\}/);

  const profilePageSrc = readWebFile("src/app/profile/page.tsx");
  assert.match(profilePageSrc, /sp\.adopted === "1"/);

  const onboardingClientSrc = readWebFile("src/components/onboarding-client.tsx");
  assert.match(onboardingClientSrc, /\/profile\?adopted=1/);
});
