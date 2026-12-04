import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function computeDistanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function classifyLocationProximity(distanceMeters) {
  if (
    distanceMeters === null ||
    distanceMeters === undefined ||
    Number.isNaN(distanceMeters)
  ) {
    return "PERMISSION_UNAVAILABLE";
  }
  return distanceMeters <= 500
    ? "GPS_NEAR_POLLING_UNIT"
    : "GPS_CAPTURED_DISTANT";
}

test("Phase 2 location proximity classifier respects 500m radius & missing permission", () => {
  // St. Georges Primary School Falomo II (6.4461, 3.4278) -> ~120m away
  const nearDist = computeDistanceMeters(6.4461, 3.4278, 6.4452, 3.4272);
  assert.ok(nearDist > 50 && nearDist < 200);
  assert.equal(classifyLocationProximity(nearDist), "GPS_NEAR_POLLING_UNIT");

  // ~14km away across Lagos
  const farDist = computeDistanceMeters(6.4461, 3.4278, 6.6143, 3.3581);
  assert.ok(farDist > 15000);
  assert.equal(classifyLocationProximity(farDist), "GPS_CAPTURED_DISTANT");

  // Declined / unavailable permission
  assert.equal(classifyLocationProximity(null), "PERMISSION_UNAVAILABLE");
  assert.equal(classifyLocationProximity(undefined), "PERMISSION_UNAVAILABLE");
});

test("Phase 2 OVH Self-Hosted Supabase bootstrap runbook and SQL scripts exist", () => {
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  assert.ok(fs.existsSync(path.join(repoRoot, "infra/ovh-supabase-setup.md")));
  assert.ok(
    fs.existsSync(
      path.join(repoRoot, "packages/db/scripts/migrate-and-seed.mjs")
    )
  );
});
