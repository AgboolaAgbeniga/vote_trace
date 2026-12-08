import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  LOCALE_DISPLAY_NAMES,
  SUPPORTED_LOCALES,
  UI_TRANSLATIONS,
  getTranslations,
  tf,
} from "../../../packages/shared/src/i18n.ts";

const WEB_ROOT = path.resolve(import.meta.dirname, "..");

test("Pure Orthography & Key Parity: all 5 languages (en, ha, yo, ig, pcm) have 100% key parity, NFC Unicode normalization, authentic diacritics, and placeholder parity", () => {
  assert.equal(LOCALE_DISPLAY_NAMES.yo, "Yorùbá");
  assert.equal(LOCALE_DISPLAY_NAMES.pcm, "Nigerian Pidgin");

  const enDict = UI_TRANSLATIONS.en;
  const baseKeys = Object.keys(enDict).sort();
  assert.ok(baseKeys.length >= 160, "Expected comprehensive full-site dictionary (>= 160 keys)");

  for (const loc of SUPPORTED_LOCALES) {
    const dict = getTranslations(loc);
    assert.deepEqual(
      Object.keys(dict).sort(),
      baseKeys,
      `Missing or extra keys in locale ${loc}`
    );

    for (const key of baseKeys) {
      const val = dict[key];
      assert.ok(typeof val === "string" && val.trim().length > 0, `Empty key ${loc}.${key}`);
      assert.equal(
        val,
        val.normalize("NFC"),
        `Non-NFC combining character found in ${loc}.${key}`
      );
      assert.equal(
        val.includes("\u2014") || val.includes("&mdash;"),
        false,
        `Forbidden em-dash found in ${loc}.${key}`
      );

      // Placeholder {var} parity
      const enVars = [...enDict[key].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      const locVars = [...val.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      assert.deepEqual(
        locVars,
        enVars,
        `Placeholder mismatch on ${loc}.${key}`
      );

      // Anti-copy-paste guard for long prose in Hausa, Yoruba, and Igbo
      if (loc !== "en" && loc !== "pcm" && enDict[key].length > 50) {
        assert.notEqual(
          val,
          enDict[key],
          `Untranslated long prose left in English for ${loc}.${key}`
        );
      }
    }
  }

  // Authentic orthography checks
  const yoAll = Object.values(UI_TRANSLATIONS.yo).join(" ");
  assert.match(yoAll, /[ẹọṣẸỌṢ]/, "Yorùbá must include standard sub-dots (ẹ, ọ, ṣ)");
  assert.match(yoAll, /[áàéèíìóòúùńǹ]/, "Yorùbá must include standard tonal marks");

  const igAll = Object.values(UI_TRANSLATIONS.ig).join(" ");
  assert.match(igAll, /[ịọụỊỌỤ]/, "Igbo must include standard Ọnwụ sub-dots (ị, ọ, ụ)");
  assert.match(igAll, /[ṅṄ]/, "Igbo must include standard overdot (ṅ)");

  const haAll = Object.values(UI_TRANSLATIONS.ha).join(" ");
  assert.match(haAll, /[ɓɗƙƁƊƘ]/, "Hausa must include standard Boko hooked letters (ɓ, ɗ, ƙ)");

  // Parameter interpolation smoke test
  assert.equal(
    tf(UI_TRANSLATIONS.en.bentoWardsSub, { count: 774 }),
    "ACROSS 774 LOCAL GOVERNMENTS"
  );
  assert.match(tf(UI_TRANSLATIONS.ha.bentoWardsSub, { count: 774 }), /774/);
});

test("Diacritic Typography & Full Component Wiring: self-hosted Noto Sans fonts loaded, line-height guards present, and core UI components consume useLocale()", () => {
  const layout = fs.readFileSync(path.join(WEB_ROOT, "src/app/layout.tsx"), "utf8");
  assert.match(layout, /import "\.\/fonts\.css";/);
  assert.ok(
    !layout.includes("next/font/google"),
    "layout.tsx must not depend on next/font/google during Docker builds"
  );

  const fontsCss = fs.readFileSync(path.join(WEB_ROOT, "src/app/fonts.css"), "utf8");
  assert.match(fontsCss, /font-family:\s*['"]Noto Sans['"]/);
  assert.match(fontsCss, /font-family:\s*['"]Noto Sans Mono['"]/);
  assert.match(fontsCss, /--font-noto-sans/);
  assert.match(fontsCss, /--font-noto-mono/);

  const fontUrls = [...fontsCss.matchAll(/url\("\/fonts\/([^"]+\.woff2)"\)/g)];
  assert.ok(fontUrls.length >= 12, "Expected self-hosted WOFF2 font subsets in fonts.css");
  for (const [, filename] of fontUrls) {
    const filePath = path.join(WEB_ROOT, "public/fonts", filename);
    assert.ok(fs.existsSync(filePath), `Missing self-hosted font asset: ${filename}`);
    assert.ok(fs.statSync(filePath).size > 4096, `Self-hosted font asset too small: ${filename}`);
  }

  const css = fs.readFileSync(path.join(WEB_ROOT, "src/app/globals.css"), "utf8");
  assert.match(css, /html\[lang="yo"\] \.font-display/);
  assert.match(css, /line-height:\s*1\.18/);

  const clientComponentsUsingLocale = [
    "src/components/site-header.tsx",
    "src/components/site-footer.tsx",
    "src/components/language-switcher.tsx",
    "src/components/status-pill.tsx",
    "src/components/inec-attribution-banner.tsx",
    "src/components/google-oauth-button.tsx",
    "src/components/receipt-copy-actions.tsx",
    "src/components/landing-content.tsx",
    "src/components/dashboard-client.tsx",
    "src/components/nigeria-map-client.tsx",
    "src/components/analytics-charts.tsx",
    "src/components/pu-explorer-client.tsx",
    "src/components/parties-view.tsx",
    "src/components/candidates-view.tsx",
    "src/components/discrepancies-client.tsx",
    "src/components/discrepancy-status-panel.tsx",
    "src/components/assistant-client.tsx",
    "src/components/integrity-client.tsx",
    "src/components/submit-wizard-client.tsx",
    "src/components/reporting-location-switcher.tsx",
    "src/components/onboarding-client.tsx",
    "src/components/profile-client.tsx",
    "src/components/review-portal-client.tsx",
    "src/components/ops-command-client.tsx",
    "src/components/legal-summary-banner.tsx",
    "src/components/translated-page-header.tsx",
    "src/components/translated-label.tsx",
  ];

  for (const rel of clientComponentsUsingLocale) {
    const src = fs.readFileSync(path.join(WEB_ROOT, rel), "utf8");
    assert.match(src, /useLocale/, `${rel} must consume useLocale()`);
    assert.equal(
      src.includes("\u2014") || src.includes("&mdash;"),
      false,
      `${rel} must not contain em-dashes`
    );
  }
});
