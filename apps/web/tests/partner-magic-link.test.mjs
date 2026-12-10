import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  PARTNER_BRIEFING_TRACKS,
  resolvePartnerBriefingSector,
} from "../src/data/partner-briefing-tracks.ts";
import {
  getEmailDomain,
  isEmailEligibleForPartnerInvite,
  isInstitutionalDomain,
  sanitizeRelativeNextPath,
} from "../src/lib/partner-invite-utils.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");

test("Partner Magic Link: institutional domain matching allows verified colleagues while restricting consumer domains to exact matches", () => {
  assert.equal(getEmailDomain("Info@Yiaga.org"), "yiaga.org");
  assert.equal(isInstitutionalDomain("info@yiaga.org"), true);
  assert.equal(isInstitutionalDomain("someone@gmail.com"), false);
  assert.equal(isInstitutionalDomain("someone@yahoo.com"), false);

  // Exact matches succeed
  assert.equal(isEmailEligibleForPartnerInvite("info@yiaga.org", "info@yiaga.org"), true);
  assert.equal(
    isEmailEligibleForPartnerInvite("imckaduna@gmail.com", "imckaduna@gmail.com"),
    true
  );

  // Same institutional domain colleague allowed
  assert.equal(
    isEmailEligibleForPartnerInvite("director@yiaga.org", "info@yiaga.org"),
    true
  );
  assert.equal(
    isEmailEligibleForPartnerInvite("lead.observer@UNDP.ORG", "registry.ng@undp.org"),
    true
  );

  // Cross-domain or consumer-domain mismatch strictly rejected
  assert.equal(
    isEmailEligibleForPartnerInvite("director@other.org", "info@yiaga.org"),
    false
  );
  assert.equal(
    isEmailEligibleForPartnerInvite("other@gmail.com", "imckaduna@gmail.com"),
    false
  );
  assert.equal(isEmailEligibleForPartnerInvite("invalid-email", "info@yiaga.org"), false);
});

test("Partner Magic Link: login next redirect sanitizer permits safe relative paths and rejects open redirects", () => {
  assert.equal(
    sanitizeRelativeNextPath("/partners/invite/abc_123"),
    "/partners/invite/abc_123"
  );
  assert.equal(sanitizeRelativeNextPath("/partners"), "/partners");
  assert.equal(sanitizeRelativeNextPath("https://evil.example.com/phish"), null);
  assert.equal(sanitizeRelativeNextPath("//evil.example.com/phish"), null);
  assert.equal(sanitizeRelativeNextPath("javascript:alert(1)"), null);
  assert.equal(sanitizeRelativeNextPath("/partners\r\nSet-Cookie: a=b"), null);
  assert.equal(sanitizeRelativeNextPath(""), null);
});

test("Partner Magic Link: new route, client UI, login redirect, and governance checks exist with zero em-dashes", () => {
  const checkedFiles = [
    "src/lib/partner-invite-utils.ts",
    "src/app/api/v1/partner/invitations/magic-accept/route.ts",
    "src/components/partner-invite-client.tsx",
    "src/app/login/page.tsx",
    "src/lib/governance-repo.ts",
  ];

  for (const rel of checkedFiles) {
    const full = path.join(WEB_ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing file: ${rel}`);
    const content = fs.readFileSync(full, "utf8");
    assert.equal(content.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
    assert.equal(content.includes("&mdash;"), false, `${rel} must contain zero &mdash;`);
  }

  const clientSrc = fs.readFileSync(
    path.join(WEB_ROOT, "src/components/partner-invite-client.tsx"),
    "utf8"
  );
  assert.match(clientSrc, /\/api\/v1\/partner\/invitations\/magic-accept/);

  const loginSrc = fs.readFileSync(path.join(WEB_ROOT, "src/app/login/page.tsx"), "utf8");
  assert.match(loginSrc, /sanitizeRelativeNextPath/);
});

test("Partner Briefing Wizard: covers 5 sectors, async inquiry wiring, sitemap registration, and zero em-dashes", () => {
  assert.equal(PARTNER_BRIEFING_TRACKS.length, 5);
  assert.equal(resolvePartnerBriefingSector("international"), "international");
  assert.equal(resolvePartnerBriefingSector("PARTY"), "party");
  assert.equal(resolvePartnerBriefingSector("unknown-sector"), "cso");

  for (const track of PARTNER_BRIEFING_TRACKS) {
    assert.equal(track.keyDeliverables.length, 4, `${track.id} needs 4 deliverables`);
    assert.equal(track.safeguards.length, 3, `${track.id} needs 3 safeguards`);
    assert.ok(track.executiveSummaryBullets.length >= 4, `${track.id} needs >= 4 summary bullets`);
    const blob = JSON.stringify(track);
    assert.equal(blob.includes("\u2014"), false, `${track.id} must contain zero em-dashes`);
    assert.equal(blob.includes("&mdash;"), false, `${track.id} must contain zero &mdash;`);
  }

  const wizardFiles = [
    "src/data/partner-briefing-tracks.ts",
    "src/components/partner-briefing-wizard.tsx",
    "src/app/partners/briefing/page.tsx",
    "src/app/partners/page.tsx",
  ];

  for (const rel of wizardFiles) {
    const full = path.join(WEB_ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing briefing wizard file: ${rel}`);
    const content = fs.readFileSync(full, "utf8");
    assert.equal(content.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
    assert.equal(content.includes("&mdash;"), false, `${rel} must contain zero &mdash;`);
  }

  const wizardSrc = fs.readFileSync(
    path.join(WEB_ROOT, "src/components/partner-briefing-wizard.tsx"),
    "utf8"
  );
  assert.match(wizardSrc, /\/api\/v1\/contact/);
  assert.match(wizardSrc, /OBSERVER_PARTNER_INQUIRY/);
  assert.match(wizardSrc, /\/videos\/votetrace-citizen-walkthrough\.mp4/);
  assert.match(wizardSrc, /\/videos\/votetrace-citizen-walkthrough-poster\.jpg/);
  assert.match(wizardSrc, /id="brief-website-hp"/);
  assert.equal(wizardSrc.includes("`agboola@votetrace.ng`"), false);

  const mp4Path = path.join(WEB_ROOT, "public/videos/votetrace-citizen-walkthrough.mp4");
  const posterPath = path.join(
    WEB_ROOT,
    "public/videos/votetrace-citizen-walkthrough-poster.jpg"
  );
  assert.ok(fs.existsSync(mp4Path), "Missing citizen walkthrough MP4 video");
  assert.ok(fs.existsSync(posterPath), "Missing citizen walkthrough poster JPEG");
  assert.ok(fs.statSync(mp4Path).size > 50_000, "Walkthrough MP4 unexpectedly small");
  assert.ok(fs.statSync(posterPath).size > 10_000, "Walkthrough poster unexpectedly small");

  const sitemapSrc = fs.readFileSync(path.join(WEB_ROOT, "src/app/sitemap.ts"), "utf8");
  assert.match(sitemapSrc, /\/partners\/briefing/);
});
