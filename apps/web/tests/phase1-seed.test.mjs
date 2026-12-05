import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const seedPath = path.resolve(
  import.meta.dirname,
  "../../../packages/db/seed/nigeria-electoral-seed.json"
);
const seed = JSON.parse(fs.readFileSync(seedPath, "utf-8"));

test("Phase 1 INEC seed contains all 36 States + FCT summing to official totals", () => {
  assert.equal(seed.states.length, 37);
  const totalLgas = seed.states.reduce((s, x) => s + x.officialLgaCount, 0);
  const totalWards = seed.states.reduce((s, x) => s + x.officialWardCount, 0);
  const totalPus = seed.states.reduce((s, x) => s + x.officialPuCount, 0);
  assert.equal(totalLgas, 774);
  assert.equal(totalWards, 8809);
  assert.equal(totalPus, 176846);
});

test("Phase 1 INEC seed contains valid registered political parties matching metadata", () => {
  const registered = seed.politicalParties.filter(
    (p) => p.registrationStatus === "REGISTERED"
  );
  assert.ok(registered.length >= 18, "Expected at least 18 registered parties");
  assert.equal(
    registered.length,
    seed.metadata.nationalSummary.registeredPoliticalParties
  );
  const acronyms = new Set(registered.map((p) => p.acronym));
  for (const expected of ["APC", "PDP", "LP", "NNPP", "APGA", "ADC", "SDP"]) {
    assert.ok(acronyms.has(expected), `Expected party ${expected}`);
  }
});

test("Phase 1 candidacies preserve superseded versions non-destructively", () => {
  const govLaLp = seed.candidacies.filter(
    (c) => c.electionId === "elec-2027-gov-la" && c.politicalPartyId === 11
  );
  assert.equal(govLaLp.length, 2);
  const v1 = govLaLp.find((c) => c.versionNumber === 1);
  const v2 = govLaLp.find((c) => c.versionNumber === 2);
  assert.ok(v1 && v2);
  assert.equal(v1.isCurrent, false);
  assert.equal(v1.supersededById, v2.id);
  assert.equal(v2.isCurrent, true);
  assert.equal(v2.candidacyStatus, "COURT_ORDERED");
});

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

test("Site copy in apps/web/src contains zero em-dashes (\\u2014)", () => {
  const srcDir = path.resolve(import.meta.dirname, "../src");
  const violations = [];
  for (const file of walkFiles(srcDir)) {
    const content = fs.readFileSync(file, "utf-8");
    content.split(/\r?\n/).forEach((line, idx) => {
      if (line.includes("\u2014") || line.includes("&mdash;")) {
        violations.push(`${path.relative(srcDir, file)}:${idx + 1}: ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(
    violations,
    [],
    `Found forbidden em-dashes in site copy:\n${violations.join("\n")}`
  );
});
