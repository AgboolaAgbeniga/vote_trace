import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Load shared Phase 4 rules & resolver directly from compiled or TS source via dynamic check
const repoRoot = path.resolve(import.meta.dirname, "../../..");
const migration0001 = fs.readFileSync(
  path.join(repoRoot, "packages/db/migrations/0001_votetrace_core.sql"),
  "utf-8"
);
const migration0002 = fs.readFileSync(
  path.join(repoRoot, "packages/db/migrations/0002_hardening.sql"),
  "utf-8"
);
const migration0004 = fs.readFileSync(
  path.join(repoRoot, "packages/db/migrations/0004_vote_source_transcription.sql"),
  "utf-8"
);
const migration0005 = fs.readFileSync(
  path.join(repoRoot, "packages/db/migrations/0005_phase4_foundations.sql"),
  "utf-8"
);
const rulesSrc = fs.readFileSync(
  path.join(repoRoot, "packages/shared/src/verification-rules.ts"),
  "utf-8"
);

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

test("Phase 4 migrations 0004 & 0005 define transcription enum, source_documents, and latest-record view", () => {
  assert.ok(migration0004.includes("VERIFIED_TRANSCRIPTION"));
  assert.ok(migration0005.includes("CREATE TABLE IF NOT EXISTS public.source_documents"));
  assert.ok(migration0005.includes("CREATE TABLE IF NOT EXISTS public.document_transcriptions"));
  assert.ok(migration0005.includes("guard_no_self_transcription"));
  assert.ok(migration0005.includes("DISTINCT ON (submission_id)"));
  assert.ok(migration0005.includes("trg_verification_records_immutable"));
});

test("Phase 4 TypeScript vocabulary matches DB CHECK & ENUM constraints", () => {
  for (const status of [
    "DRAFT",
    "CONFIRMED_RECEIVED",
    "AWAITING_TRANSCRIPTION",
    "PROCESSING_AI",
    "VERIFIED",
    "FLAGGED_FOR_REVIEW",
  ]) {
    assert.ok(migration0005.includes(`'${status}'`), `DB missing status ${status}`);
    assert.ok(rulesSrc.includes(`"${status}"`), `TS missing status ${status}`);
  }
  for (const decision of [
    "APPROVED",
    "REJECTED",
    "FURTHER_EVIDENCE_REQUESTED",
    "CORROBORATED",
    "CONFLICTING",
  ]) {
    assert.ok(migration0002.includes(`'${decision}'`), `DB missing decision ${decision}`);
    assert.ok(rulesSrc.includes(`"${decision}"`), `TS missing decision ${decision}`);
  }
  for (const role of ["INDEPENDENT_REVIEWER", "AUDITOR", "ADMIN"]) {
    assert.ok(migration0001.includes(`'${role}'`), `DB missing role ${role}`);
    assert.ok(rulesSrc.includes(`"${role}"`), `TS missing role ${role}`);
  }
});

test("Phase 4 sharp WebP derivative re-encoding works cleanly on synthetic image", async () => {
  const png = await sharp({
    create: {
      width: 120,
      height: 80,
      channels: 3,
      background: { r: 0, g: 135, b: 81 },
    },
  })
    .png()
    .toBuffer();

  const { data: webp, info } = await sharp(png)
    .webp({ quality: 88 })
    .toBuffer({ resolveWithObject: true });

  assert.equal(info.format, "webp");
  assert.equal(info.width, 120);
  assert.equal(info.height, 80);
  assert.ok(webp.length > 0);
});

test("Phase 4 API routes and /review portal page exist", () => {
  const required = [
    "apps/web/src/lib/evidence-processing.ts",
    "apps/web/src/lib/verification-repo.ts",
    "apps/web/src/app/api/v1/verification/[id]/route.ts",
    "apps/web/src/app/api/v1/review/tasks/claim/route.ts",
    "apps/web/src/app/api/v1/review/tasks/[id]/route.ts",
    "apps/web/src/app/api/v1/review/tasks/[id]/transcription/route.ts",
    "apps/web/src/app/api/v1/review/tasks/[id]/decision/route.ts",
    "apps/web/src/app/api/v1/internal/jobs/sweep/route.ts",
    "apps/web/src/app/review/page.tsx",
    "apps/web/src/components/review-portal-client.tsx",
    "packages/db/scripts/grant-role.mjs",
    "packages/db/scripts/import-constituencies.mjs",
    "apps/backend-ai/app/ingestion/inec_pdf_ingester.py",
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(repoRoot, rel)), `Missing ${rel}`);
  }
});

test("Phase 4.6 site copy contains zero overstated AI-powered / AI-assisted / PaddleOCR claims", () => {
  const srcDir = path.resolve(import.meta.dirname, "../src");
  const forbidden = /\b(AI-powered|AI-assisted|PaddleOCR|OpenCV|Manual-vs-AI)\b/i;
  const violations = [];
  for (const file of walkFiles(srcDir)) {
    const content = fs.readFileSync(file, "utf-8");
    content.split(/\r?\n/).forEach((line, idx) => {
      if (forbidden.test(line)) {
        violations.push(`${path.relative(srcDir, file)}:${idx + 1}: ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(
    violations,
    [],
    `Found overstated AI copy claims:\n${violations.join("\n")}`
  );
});
