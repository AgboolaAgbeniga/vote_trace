import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  buildMerkleInclusionProof,
  buildRfc3161TimeStampReqDer,
  computeMerkleRoot,
  hashMerkleNode,
  sha256HexFromUtf8,
  verifyMerkleInclusionProof,
} from "../../../packages/shared/src/merkle-integrity.ts";
import {
  getTranslations,
  SUPPORTED_LOCALES,
  UI_TRANSLATIONS,
} from "../../../packages/shared/src/i18n.ts";

const repoRoot = path.resolve(import.meta.dirname, "../../..");

test("Phase 8 pure FIPS 180-4 SHA-256 matches Node crypto across ASCII, UTF-8 Nigerian text, and multi-block inputs", () => {
  const samples = [
    "",
    "abc",
    "VoteTrace Nigeria 2027 Form EC8A",
    "Yorùbá · Hausa · Ìgbò · Nigerian Pidgin 🇳🇬",
    "A".repeat(1024),
  ];
  for (const s of samples) {
    const expected = crypto.createHash("sha256").update(s, "utf8").digest("hex");
    assert.equal(sha256HexFromUtf8(s), expected, `Mismatch for sample length ${s.length}`);
  }
});

test("Phase 8 RFC 6962 Merkle tree & inclusion proofs pass across 1, 2, 7, and 128 leaves and reject tampering", () => {
  for (const n of [1, 2, 7, 128]) {
    const leaves = Array.from({ length: n }, (_, i) =>
      sha256HexFromUtf8(`leaf-${n}-${i}`)
    );
    const root = computeMerkleRoot(leaves);
    for (const targetIdx of [0, Math.floor(n / 2), n - 1]) {
      const proof = buildMerkleInclusionProof(leaves, leaves[targetIdx]);
      assert.ok(proof, `Proof missing for n=${n}, idx=${targetIdx}`);
      assert.equal(proof.merkleRoot, root);
      assert.equal(verifyMerkleInclusionProof(proof), true);

      // Tampering with leaf must fail verification
      const tamperedLeaf = {
        ...proof,
        leafHash: sha256HexFromUtf8("tampered-leaf"),
      };
      assert.equal(verifyMerkleInclusionProof(tamperedLeaf), false);

      // Tampering with sibling or swapping LEFT/RIGHT must fail when tree has >= 2 leaves
      if (proof.steps.length > 0) {
        const tamperedStep = {
          ...proof,
          steps: proof.steps.map((st, idx) =>
            idx === 0 ? { ...st, siblingHash: "0".repeat(64) } : st
          ),
        };
        assert.equal(verifyMerkleInclusionProof(tamperedStep), false);
      }
    }
  }

  // RFC 6962 domain separation: internal node hash cannot forge a single leaf
  const a = sha256HexFromUtf8("doc-a");
  const b = sha256HexFromUtf8("doc-b");
  const twoLeafRoot = computeMerkleRoot([a, b]);
  const forgedSingleLeaf = hashMerkleNode(a, b);
  assert.notEqual(computeMerkleRoot([forgedSingleLeaf]), twoLeafRoot);
});

test("Phase 8 ASN.1 DER RFC 3161 TimeStampReq encodes SHA-256 OID and exact 32-byte Merkle root", () => {
  const root = sha256HexFromUtf8("merkle-checkpoint-2027");
  const der = buildRfc3161TimeStampReqDer(root);
  const derHex = Buffer.from(der).toString("hex");
  assert.equal(der.length, 59);
  assert.equal(der[0], 0x30); // ASN.1 SEQUENCE
  assert.ok(
    derHex.includes("0609608648016503040201"),
    "Must embed SHA-256 OID 2.16.840.1.101.3.4.2.1"
  );
  assert.ok(derHex.includes(root), "Must embed exact 32-byte Merkle root");
  assert.ok(derHex.endsWith("0101ff"), "Must set certReq = TRUE");
});

test("Phase 8 5-language Nigerian localization (en, ha, yo, ig, pcm) has full key parity and zero em-dashes", () => {
  const baseKeys = Object.keys(UI_TRANSLATIONS.en).sort();
  assert.deepEqual([...SUPPORTED_LOCALES], ["en", "ha", "yo", "ig", "pcm"]);
  for (const loc of SUPPORTED_LOCALES) {
    const dict = getTranslations(loc);
    assert.deepEqual(Object.keys(dict).sort(), baseKeys, `Key mismatch in ${loc}`);
    for (const [k, v] of Object.entries(dict)) {
      assert.ok(v.trim().length > 0, `Empty translation ${loc}.${k}`);
      assert.equal(
        v.includes("\u2014") || v.includes("&mdash;"),
        false,
        `Em-dash found in ${loc}.${k}`
      );
    }
  }
});

test("Phase 8 migration 0007 locks SECURITY DEFINER purges, defines audit verifier, and guards checkpoints", () => {
  const sql = fs.readFileSync(
    path.join(repoRoot, "packages/db/migrations/0007_phase8_merkle_and_security.sql"),
    "utf-8"
  );
  for (const marker of [
    "SET search_path = public",
    "REVOKE ALL ON FUNCTION public.purge_expired_private_location() FROM PUBLIC, anon, authenticated",
    "REVOKE ALL ON FUNCTION public.purge_stale_drafts() FROM PUBLIC, anon, authenticated",
    "GRANT EXECUTE ON FUNCTION public.purge_expired_private_location() TO service_role",
    "CREATE OR REPLACE FUNCTION public.verify_audit_events_chain",
    "CREATE TABLE IF NOT EXISTS public.integrity_checkpoints",
    "trg_integrity_checkpoints_immutable",
    "auditor_read_legal_holds",
  ]) {
    assert.ok(sql.includes(marker), `0007 missing ${marker}`);
  }
});

test("Phase 8 security headers, public_access_state gating, routes, and docs exist with zero em-dashes", () => {
  const nextCfg = fs.readFileSync(
    path.join(repoRoot, "apps/web/next.config.ts"),
    "utf-8"
  );
  for (const hdr of [
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Referrer-Policy",
    "Permissions-Policy",
    "Strict-Transport-Security",
  ]) {
    assert.ok(nextCfg.includes(hdr), `next.config.ts missing header ${hdr}`);
  }

  const resultsRepo = fs.readFileSync(
    path.join(repoRoot, "apps/web/src/lib/results-repo.ts"),
    "utf-8"
  );
  assert.ok(resultsRepo.includes("public_access_state"));

  const required = [
    "packages/db/migrations/0007_phase8_merkle_and_security.sql",
    "packages/shared/src/merkle-integrity.ts",
    "packages/shared/src/i18n.ts",
    "apps/web/src/lib/security-integrity-repo.ts",
    "apps/web/src/app/api/v1/integrity/checkpoints/route.ts",
    "apps/web/src/app/api/v1/admin/legal-holds/route.ts",
    "apps/web/src/app/api/v1/admin/legal-holds/[id]/release/route.ts",
    "apps/web/src/app/api/v1/admin/documents/[id]/access/route.ts",
    "apps/web/src/lib/locale-context.tsx",
    "apps/web/src/components/language-switcher.tsx",
    "apps/web/src/app/integrity/page.tsx",
    "apps/web/src/components/integrity-client.tsx",
    "scripts/load-and-2g-chaos-bench.mjs",
    "docs/SECURITY_NDPA_AUDIT_CHECKLIST.md",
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
