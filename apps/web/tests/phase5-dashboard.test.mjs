import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "../../..");

test("Phase 5 public results APIs, dashboard, map, and polling-unit detail pages exist", () => {
  const required = [
    "apps/web/src/lib/results-repo.ts",
    "apps/web/src/app/api/v1/results/route.ts",
    "apps/web/src/app/api/v1/results/state/[id]/route.ts",
    "apps/web/src/app/api/v1/results/lga/[id]/route.ts",
    "apps/web/src/app/api/v1/results/polling-unit/[id]/route.ts",
    "apps/web/src/app/dashboard/page.tsx",
    "apps/web/src/components/dashboard-client.tsx",
    "apps/web/src/app/results/polling-unit/[id]/page.tsx",
    "apps/web/src/app/map/page.tsx",
    "apps/web/src/components/nigeria-map-client.tsx",
    "apps/web/src/data/nigeria-states-centroids.ts",
    "packages/db/scripts/dedupe-paired-tickets.mjs",
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(repoRoot, rel)), `Missing ${rel}`);
  }
});

test("Phase 5 Nigeria centroids cover all 36 States + FCT (IDs 1 to 37)", () => {
  const src = fs.readFileSync(
    path.join(repoRoot, "apps/web/src/data/nigeria-states-centroids.ts"),
    "utf-8"
  );
  for (let id = 1; id <= 37; id++) {
    assert.ok(
      new RegExp(`\\b${id}:\\s*\\[`).test(src),
      `Missing centroid for state ID ${id}`
    );
  }
});
