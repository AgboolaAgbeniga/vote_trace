import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { WHATSAPP_CHANNEL_URL } from "../src/lib/seo.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");

function readWebFile(relPath) {
  return fs.readFileSync(path.join(WEB_ROOT, relPath), "utf8");
}

test("WhatsApp Channel & Adopt PU Funnel: canonical constant is defined and wired across all 9 key surfaces with zero em-dashes", () => {
  assert.equal(
    WHATSAPP_CHANNEL_URL,
    "https://whatsapp.com/channel/0029Vb9VvfZKAwEc4T3ed30y"
  );

  const wiredFiles = [
    "src/components/site-footer.tsx",
    "src/app/guides/page.tsx",
    "src/app/guides/[slug]/page.tsx",
    "src/app/blog/page.tsx",
    "src/app/blog/[slug]/page.tsx",
    "src/app/elections/page.tsx",
    "src/app/elections/[stateSlug]/page.tsx",
    "src/components/partner-briefing-wizard.tsx",
    "src/components/contact-form-client.tsx",
  ];

  for (const rel of wiredFiles) {
    const src = readWebFile(rel);
    assert.match(src, /WHATSAPP_CHANNEL_URL/, `${rel} must reference WHATSAPP_CHANNEL_URL`);
    assert.equal(src.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
    assert.equal(src.includes("&mdash;"), false, `${rel} must contain zero &mdash;`);
  }

  assert.match(readWebFile("src/components/site-footer.tsx"), /href="\/onboarding"/);
  assert.match(readWebFile("src/app/guides/page.tsx"), /href="\/onboarding"/);
  assert.match(readWebFile("src/components/contact-form-client.tsx"), /href="\/onboarding"/);
  assert.match(readWebFile("src/components/partner-briefing-wizard.tsx"), /href="\/register"/);
});

test("Offline Cryptographic Verifier Links: zero misplaced /verify verifier links remain", () => {
  const cleanedFiles = [
    "src/app/blog/page.tsx",
    "src/data/blog-posts.ts",
    "src/data/partner-briefing-tracks.ts",
    "src/components/partner-briefing-wizard.tsx",
  ];

  for (const rel of cleanedFiles) {
    const src = readWebFile(rel);
    assert.equal(
      /\/verify\b/.test(src),
      false,
      `${rel} must route offline verifier references to /integrity instead of /verify`
    );
    assert.match(src, /\/integrity\b/, `${rel} should link to /integrity`);
    assert.equal(src.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
  }
});

test("Live Citizen Flow Hardening: PU explorer, auth next redirects, pre-selected PU, 2G outbox banner, and receipt sharing", () => {
  const puExplorer = readWebFile("src/components/pu-explorer-client.tsx");
  assert.match(puExplorer, /\/onboarding\?pu=/);
  assert.match(puExplorer, /\/submit\?pu=/);

  const onboardingPage = readWebFile("src/app/onboarding/page.tsx");
  assert.match(onboardingPage, /getPollingUnitByIdOrCodeLive/);
  assert.match(onboardingPage, /\/login\?next=/);
  assert.match(onboardingPage, /preselectedPu/);

  const onboardingClient = readWebFile("src/components/onboarding-client.tsx");
  assert.match(onboardingClient, /preselectedPu/);
  assert.match(onboardingClient, /initialStateId/);

  const submitPage = readWebFile("src/app/submit/page.tsx");
  assert.match(submitPage, /getPollingUnitByIdOrCodeLive/);
  assert.match(submitPage, /\/login\?next=/);
  assert.match(submitPage, /initialPollingUnit/);

  const submitWizard = readWebFile("src/components/submit-wizard-client.tsx");
  assert.match(submitWizard, /initialPollingUnit/);
  assert.match(submitWizard, /window\.addEventListener\("online"/);
  assert.match(submitWizard, /window\.addEventListener\("offline"/);
  assert.match(submitWizard, /OFFLINE \/ WEAK SIGNAL DETECTED/);

  const locationSwitcher = readWebFile("src/components/reporting-location-switcher.tsx");
  assert.match(locationSwitcher, /initialPollingUnit/);

  const loginPage = readWebFile("src/app/login/page.tsx");
  assert.match(loginPage, /GoogleOAuthButton nextPath=\{nextPath\}/);
  assert.match(loginPage, /\/register\?next=/);

  const registerPage = readWebFile("src/app/register/page.tsx");
  assert.match(registerPage, /sanitizeRelativeNextPath/);
  assert.match(registerPage, /GoogleOAuthButton nextPath=\{nextPath\}/);
  assert.match(registerPage, /params\.set\("next"/);

  const verifyPage = readWebFile("src/app/verify/page.tsx");
  assert.match(verifyPage, /sanitizeRelativeNextPath/);
  assert.match(verifyPage, /nextPath \?\? "\/onboarding"/);

  const oauthGoogle = readWebFile("src/app/api/v1/auth/oauth/google/route.ts");
  assert.match(oauthGoogle, /sanitizeRelativeNextPath/);
  assert.match(oauthGoogle, /vt_oauth_next/);

  const oauthCallback = readWebFile("src/app/api/v1/auth/callback/route.ts");
  assert.match(oauthCallback, /sanitizeRelativeNextPath/);
  assert.match(oauthCallback, /vt_oauth_next/);
  assert.match(oauthCallback, /cookies\.delete/);

  const receiptActions = readWebFile("src/components/receipt-copy-actions.tsx");
  assert.match(receiptActions, /https:\/\/wa\.me\/\?text=/);
  assert.match(receiptActions, /Share on WhatsApp/);

  const submissionReceiptPage = readWebFile("src/app/submissions/[slug]/page.tsx");
  assert.match(submissionReceiptPage, /href="\/integrity"/);

  const modifiedCitizenFiles = [
    "src/components/pu-explorer-client.tsx",
    "src/app/onboarding/page.tsx",
    "src/components/onboarding-client.tsx",
    "src/app/submit/page.tsx",
    "src/components/submit-wizard-client.tsx",
    "src/components/reporting-location-switcher.tsx",
    "src/app/login/page.tsx",
    "src/app/register/page.tsx",
    "src/app/verify/page.tsx",
    "src/components/google-oauth-button.tsx",
    "src/app/api/v1/auth/oauth/google/route.ts",
    "src/app/api/v1/auth/callback/route.ts",
    "src/components/receipt-copy-actions.tsx",
    "src/app/submissions/[slug]/page.tsx",
  ];

  for (const rel of modifiedCitizenFiles) {
    const src = readWebFile(rel);
    assert.equal(src.includes("\u2014"), false, `${rel} must contain zero em-dashes`);
    assert.equal(src.includes("&mdash;"), false, `${rel} must contain zero &mdash;`);
  }
});
