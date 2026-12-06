import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { normalizeConstituencyName } from "../../../packages/db/scripts/build-constituencies-dataset.mjs";
import { computeSection32Diff } from "../../../packages/db/scripts/sync-section32-candidates.mjs";
import { NIGERIA_STATES_GEOJSON } from "../src/data/nigeria-states-geojson.ts";
import { NIGERIA_STATE_CENTROIDS } from "../src/data/nigeria-states-centroids.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");

test("Cutover #12: constituency canonicalizer strips diagonal INEC watermark prefixes and dataset hits 109 / 360 / 991+", () => {
  assert.equal(normalizeConstituencyName("I ABIA CENTRAL"), "ABIA CENTRAL");
  assert.equal(normalizeConstituencyName("N ABA NORTH / ABA SOUTH"), "ABA NORTH/ABA SOUTH");
  assert.equal(normalizeConstituencyName("I ISUIKWUATO/UMU- NNEOCHI"), "ISUIKWUATO/UMU-NNEOCHI");

  const datasetPath = path.join(
    REPO_ROOT,
    "packages/db/seed/nigeria-constituencies-2027.json"
  );
  assert.ok(fs.existsSync(datasetPath), "nigeria-constituencies-2027.json must exist");
  const rows = JSON.parse(fs.readFileSync(datasetPath, "utf-8"));
  const sen = rows.filter((r) => r.category === "SENATORIAL").length;
  const hr = rows.filter((r) => r.category === "HOUSE_OF_REPS").length;
  const sha = rows.filter((r) => r.category === "STATE_HOUSE_OF_ASSEMBLY").length;

  assert.equal(sen, 109);
  assert.equal(hr, 360);
  assert.ok(sha >= 991, `Expected >= 991 State Assembly seats, got ${sha}`);
});

test("Cutover #13: Section 32 differential engine handles UNCHANGED, SUBSTITUTED v1->v2, NEWLY_ADDED, and protects omitted rows", () => {
  const currentActive = [
    {
      id: "cy-1",
      election_id: "elec-pres",
      political_party_id: 1,
      candidate_name: "TINUBU BOLA AHMED",
      running_mate_name: "SHETTIMA KASHIM",
      version_number: 1,
    },
    {
      id: "cy-2",
      election_id: "elec-pres",
      political_party_id: 2,
      candidate_name: "OLD CANDIDATE NAME",
      running_mate_name: "OLD MATE",
      version_number: 1,
    },
    {
      id: "cy-3",
      election_id: "elec-lagos-gov",
      political_party_id: 3,
      candidate_name: "UNTOUCHED STATE CANDIDATE",
      running_mate_name: null,
      version_number: 1,
    },
  ];

  const incoming = [
    {
      election_id: "elec-pres",
      political_party_id: 1,
      candidate_name: "BOLA AHMED TINUBU",
      running_mate_name: "KASHIM SHETTIMA",
    },
    {
      election_id: "elec-pres",
      political_party_id: 2,
      candidate_name: "NEW COURT CANDIDATE",
      running_mate_name: "OLD MATE",
      remarks: "Substituted per Federal High Court Order",
    },
    {
      election_id: "elec-pres",
      political_party_id: 4,
      candidate_name: "NEW PARTY ENTRANT",
      running_mate_name: "NEW PARTY MATE",
    },
  ];

  const diff = computeSection32Diff(currentActive, incoming, {
    confirmWithdrawals: false,
  });

  assert.equal(diff.summary.unchangedCount, 1);
  assert.equal(diff.summary.substitutedCount, 1);
  assert.equal(diff.substituted[0].nextVersion, 2);
  assert.equal(diff.substituted[0].changeReason, "COURT_ORDER_SUBSTITUTION");
  assert.equal(diff.summary.newlyAddedCount, 1);
  // Partial upload must NEVER drop cy-3 when confirmWithdrawals is false
  assert.equal(diff.summary.omittedProtectedCount, 1);
  assert.equal(diff.summary.withdrawalsCount, 0);
});

test("Cutover #14: 37-State Nigeria GeoJSON has closed valid rings for all 36 States + FCT and map supports NEXT_PUBLIC_MAP_STYLE_URL", () => {
  assert.equal(NIGERIA_STATES_GEOJSON.type, "FeatureCollection");
  assert.equal(NIGERIA_STATES_GEOJSON.features.length, 37);

  const seenIds = new Set();
  for (const feat of NIGERIA_STATES_GEOJSON.features) {
    const sid = feat.properties.stateId;
    assert.ok(sid >= 1 && sid <= 37);
    seenIds.add(sid);
    const ring = feat.geometry.coordinates[0];
    assert.ok(ring.length >= 4, `State ${sid} ring must have >= 4 coords`);
    assert.deepEqual(ring[0], ring[ring.length - 1], `State ${sid} ring must be closed`);

    const centroid = NIGERIA_STATE_CENTROIDS[sid];
    assert.ok(centroid, `Missing centroid for state ${sid}`);
    const lngs = ring.map((c) => c[0]);
    const lats = ring.map((c) => c[1]);
    assert.ok(
      centroid[0] >= Math.min(...lngs) - 0.5 && centroid[0] <= Math.max(...lngs) + 0.5,
      `State ${sid} centroid lng out of polygon bbox`
    );
    assert.ok(
      centroid[1] >= Math.min(...lats) - 0.5 && centroid[1] <= Math.max(...lats) + 0.5,
      `State ${sid} centroid lat out of polygon bbox`
    );
  }
  assert.equal(seenIds.size, 37);

  const mapSrc = fs.readFileSync(
    path.join(REPO_ROOT, "apps/web/src/components/nigeria-map-client.tsx"),
    "utf-8"
  );
  assert.ok(mapSrc.includes("NEXT_PUBLIC_MAP_STYLE_URL"));
  assert.ok(mapSrc.includes("state-choropleth-fill"));
  assert.ok(!mapSrc.includes("\u2014"), "nigeria-map-client.tsx must contain zero em-dashes");
});
