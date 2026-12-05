#!/usr/bin/env node
/**
 * VoteTrace Nigeria - Purge Phase 1 Sample Seed Rows from Live Supabase
 *
 * Deletes ONLY the deterministic Phase 1 sample rows (5 sample elections,
 * 19 sample candidacies, and their sample candidates) while preserving
 * all real INEC data (37 States, 774 LGAs, 8,809 Wards, 176,846 Polling Units,
 * 22 real INEC parties, and all real INEC extracted elections/candidates).
 *
 * Runs over HTTP (PostgREST with SUPABASE_SERVICE_ROLE_KEY, no SSH tunnel needed).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf-8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(path.join(ROOT, ".env"));
loadEnvFile(path.join(ROOT, "apps", "web", ".env.local"));

function deterministicUuid(namespace, key) {
  const hash = crypto
    .createHash("sha256")
    .update(`votetrace:${namespace}:${key}`)
    .digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }

  const seed = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, "packages/db/seed/nigeria-electoral-seed.json"),
      "utf-8"
    )
  );

  const sampleElecIds = seed.elections.map((e) => deterministicUuid("election", e.id));
  const sampleCandIds = seed.candidates.map((c) => deterministicUuid("candidate", c.id));
  const sampleCyIds = seed.candidacies.map((cy) => deterministicUuid("candidacy", cy.id));

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };

  async function delByIds(table, ids) {
    if (ids.length === 0) return;
    const filter = `id=in.(${ids.join(",")})`;
    const res = await fetch(`${supabaseUrl}/rest/v1/${table}?${filter}`, {
      method: "DELETE",
      headers,
    });
    if (!res.ok) {
      console.warn(`  [WARN] Delete on ${table}: ${res.status} ${await res.text()}`);
    } else {
      console.log(`  [OK] Purged ${ids.length} sample IDs from public.${table}.`);
    }
  }

  // Clear superseded_by_id self-FK on sample candidacies first
  await fetch(
    `${supabaseUrl}/rest/v1/candidacies?id=in.(${sampleCyIds.join(",")})`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ superseded_by_id: null }),
    }
  );

  await delByIds("candidacies", sampleCyIds);
  await delByIds("candidates", sampleCandIds);
  await delByIds("elections", sampleElecIds);

  console.log("[DONE] All Phase 1 sample elections/candidates purged from live Supabase.");
}

main().catch((err) => {
  console.error("Purge failed:", err.message);
  process.exit(1);
});
