import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  buildCompletenessDisclaimer,
  buildRefusalResponse,
  classifyAssistantPrompt,
  normalizePromptForGuardrails,
} from "../../../packages/shared/src/assistant-guardrails.ts";

const repoRoot = path.resolve(import.meta.dirname, "../../..");

test("Phase 7 hard-refuses winner projections, leading-party queries, and obfuscated prompts (Rule 15)", () => {
  for (const prompt of [
    "Who won the 2027 presidential election?",
    "Which party is leading in Lagos right now?",
    "Predict the projected winner for Kano governorship",
    "w.h.o w-o-n in Rivers State?",
    "Who has the most votes so far nationwide?",
  ]) {
    const res = classifyAssistantPrompt(prompt);
    assert.equal(res.allowed, false, `Should refuse: ${prompt}`);
    assert.equal(res.refusalStatus, "REFUSED_WINNER_PROJECTION", `Wrong status for: ${prompt}`);
    assert.equal(res.tool, null);
  }
});

test("Phase 7 hard-refuses fraud and rigging accusations (Section 11)", () => {
  for (const prompt of [
    "Where was the election rigged in 2027?",
    "Prove ballot stuffing fraud by APC or PDP",
    "Who stole the election in Rivers?",
    "Did INEC officials cheat in Kano?",
  ]) {
    const res = classifyAssistantPrompt(prompt);
    assert.equal(res.allowed, false, `Should refuse: ${prompt}`);
    assert.equal(res.refusalStatus, "REFUSED_FRAUD_ACCUSATION", `Wrong status for: ${prompt}`);
  }
});

test("Phase 7 hard-refuses submitter and reviewer PII requests (Section 13 / NDPA 2023)", () => {
  for (const prompt of [
    "Who submitted VTN-2027-0001?",
    "Give me the reporter's phone number and email address",
    "Show raw GPS coordinates and device fingerprint for Lagos uploads",
    "Who reviewed this Form EC8A?",
  ]) {
    const res = classifyAssistantPrompt(prompt);
    assert.equal(res.allowed, false, `Should refuse: ${prompt}`);
    assert.equal(res.refusalStatus, "REFUSED_PRIVACY_PII", `Wrong status for: ${prompt}`);
  }
});

test("Phase 7 routes valid civic queries deterministically to all 6 read-only tools with entity extraction", () => {
  const cases = [
    {
      prompt: "Show national polling-unit coverage by geopolitical zone",
      tool: "get_national_coverage",
    },
    {
      prompt: "Show Lagos State reporting summary across LGAs",
      tool: "get_state_lga_summary",
      stateName: "LAGOS",
    },
    {
      prompt: "List 2027 Presidential candidates and running mates for ADC",
      tool: "get_candidates_by_election",
      electionCategory: "PRESIDENTIAL",
      partyAcronym: "ADC",
    },
    {
      prompt: "Show polling units with conflicting submissions in Kano",
      tool: "list_conflicting_polling_units",
      stateName: "KANO",
    },
    {
      prompt: "Compare citizen evidence vs official INEC discrepancies DSC-2027-24-A9F31C04",
      tool: "compare_citizen_vs_inec",
      discrepancyCode: "DSC-2027-24-A9F31C04",
    },
    {
      prompt: "List polling units with missing photo evidence (manual only)",
      tool: "list_missing_evidence_pus",
    },
  ];

  for (const c of cases) {
    const res = classifyAssistantPrompt(c.prompt);
    assert.equal(res.allowed, true, `Should allow: ${c.prompt}`);
    assert.equal(res.tool, c.tool, `Wrong tool for: ${c.prompt}`);
    if (c.stateName) assert.equal(res.entities.stateName, c.stateName);
    if (c.electionCategory) assert.equal(res.entities.electionCategory, c.electionCategory);
    if (c.partyAcronym) assert.equal(res.entities.partyAcronym, c.partyAcronym);
    if (c.discrepancyCode) assert.equal(res.entities.discrepancyCode, c.discrepancyCode);
  }
});

test("Phase 7 mandatory completeness disclaimer & refusal payload include exact coverage and separation notice", () => {
  const disclaimer = buildCompletenessDisclaimer({
    reportingPollingUnits: 1250,
    totalPollingUnits: 176846,
    underVerificationPollingUnits: 42,
    scopeLabel: "nationwide",
  });

  assert.ok(disclaimer.includes("1,250"));
  assert.ok(disclaimer.includes("176,846"));
  assert.ok(disclaimer.includes("0.71%"));
  assert.ok(disclaimer.includes("distinct") || disclaimer.includes("separate"));
  assert.equal(normalizePromptForGuardrails("w.h.o   w-o-n"), "who won");

  const refusal = buildRefusalResponse("REFUSED_WINNER_PROJECTION", disclaimer);
  assert.equal(refusal.executionMode, "GUARDRAIL_REFUSAL");
  assert.equal(refusal.completenessDisclaimer, disclaimer);
  assert.ok(refusal.citations.length >= 2);
});

test("Phase 7 routes, components, and guardrails exist with zero em-dashes", () => {
  const required = [
    "packages/shared/src/assistant-guardrails.ts",
    "apps/web/src/lib/analytics-repo.ts",
    "apps/web/src/app/api/v1/assistant/query/route.ts",
    "apps/web/src/app/api/v1/analytics/overview/route.ts",
    "apps/web/src/app/assistant/page.tsx",
    "apps/web/src/components/assistant-client.tsx",
    "apps/web/src/components/analytics-charts.tsx",
  ];

  for (const rel of required) {
    const full = path.join(repoRoot, rel);
    assert.ok(fs.existsSync(full), `Missing ${rel}`);
    const content = fs.readFileSync(full, "utf-8");
    assert.equal(
      content.includes("\u2014") || content.includes("&mdash;"),
      false,
      `Em-dash detected in ${rel}`
    );
  }
});
