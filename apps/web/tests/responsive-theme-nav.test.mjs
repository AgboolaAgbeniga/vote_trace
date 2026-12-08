import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const WEB_ROOT = path.resolve(process.cwd());

test("Light Theme & Older-Citizen Readability: white canvas (#FFFFFF), high-contrast charcoal ink (#111827), and WCAG AA Nigerian green (#008751)", () => {
  const tw = fs.readFileSync(path.join(WEB_ROOT, "tailwind.config.ts"), "utf8");
  assert.match(tw, /canvas:\s*"#FFFFFF"/);
  assert.match(tw, /white:\s*"#111827"/);
  assert.match(tw, /green:\s*"#008751"/);

  const css = fs.readFileSync(
    path.join(WEB_ROOT, "src/app/globals.css"),
    "utf8"
  );
  assert.match(css, /color-scheme:\s*light/);
  assert.match(css, /overflow-x:\s*clip/);
  assert.match(css, /text-base sm:text-\[15px\]/);
  assert.match(css, /prefers-reduced-motion/);

  const layout = fs.readFileSync(
    path.join(WEB_ROOT, "src/app/layout.tsx"),
    "utf8"
  );
  assert.match(layout, /width:\s*"device-width"/);
  assert.match(layout, /viewportFit:\s*"cover"/);
  assert.match(layout, /colorScheme:\s*"light"/);
  assert.match(layout, /Skip to main content/);

  const manifest = fs.readFileSync(
    path.join(WEB_ROOT, "src/app/manifest.ts"),
    "utf8"
  );
  assert.match(manifest, /background_color:\s*"#FFFFFF"/);
});

test("Streamlined Navbar & Responsive Layout: badge-free logo, <=3 primary links + Explore menu, full mobile drawer, and unwrapped table/map fixes", () => {
  const header = fs.readFileSync(
    path.join(WEB_ROOT, "src/components/site-header.tsx"),
    "utf8"
  );
  assert.match(header, /<VoteTraceLogo variant="horizontal" size="sm" showBadge=\{false\} \/>/);
  assert.match(header, /PRIMARY_NAV_ITEMS/);
  assert.match(header, /EXPLORE_CIVIC_ITEMS/);
  assert.match(header, /EXPLORE_REGISTER_ITEMS/);
  assert.match(header, /aria-haspopup="menu"/);
  assert.match(header, /100dvh/);
  assert.match(header, /href="\/submit"/);
  assert.match(header, /href="\/review"/);
  assert.match(header, /href="\/ops"/);

  const dashboard = fs.readFileSync(
    path.join(WEB_ROOT, "src/components/dashboard-client.tsx"),
    "utf8"
  );
  assert.match(dashboard, /overflow-x-auto overflow-y-auto/);
  assert.match(dashboard, /min-w-\[520px\]/);

  const map = fs.readFileSync(
    path.join(WEB_ROOT, "src/components/nigeria-map-client.tsx"),
    "utf8"
  );
  assert.match(map, /h-\[360px\] w-full overflow-hidden rounded-tile border border-vt-frame sm:h-\[460px\] lg:h-\[560px\]/);

  for (const rel of [
    "src/components/site-header.tsx",
    "src/components/site-footer.tsx",
    "src/components/votetrace-logo.tsx",
    "src/components/status-pill.tsx",
    "src/app/globals.css",
    "src/app/layout.tsx",
  ]) {
    const content = fs.readFileSync(path.join(WEB_ROOT, rel), "utf8");
    assert.ok(
      !content.includes("\u2014") && !content.includes("&mdash;"),
      `${rel} must not contain em-dashes`
    );
  }
});
