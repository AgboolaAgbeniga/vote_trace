#!/usr/bin/env node
/**
 * VoteTrace Nigeria - Zero-Data-Loss Paired-Ticket Deduplication
 *
 * Removes ONLY un-split Presidential / Governorship candidacy rows
 * (deputy_or_running_mate_id IS NULL) where a verified clean split row
 * (deputy_or_running_mate_id IS NOT NULL) ALREADY exists for the EXACT SAME
 * (election_id, political_party_id) in live Supabase.
 *
 * Any un-split row with NO split replacement is NEVER deleted and is printed
 * for manual inspection.
 *
 * Runs over HTTP (PostgREST with SUPABASE_SERVICE_ROLE_KEY, no SSH tunnel needed).
 */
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

async function main() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };

  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | ZERO-DATA-LOSS PAIRED-TICKET DEDUPLICATION");
  console.log("==================================================================");

  for (const cat of ["PRESIDENTIAL", "GOVERNORSHIP"]) {
    const res = await fetch(
      `${base}/rest/v1/candidacies?select=id,election_id,political_party_id,candidate_id,deputy_or_running_mate_id,candidates!candidacies_candidate_id_fkey(full_name),political_parties(acronym),elections!inner(category,title)&elections.category=eq.${cat}&limit=1000`,
      { headers }
    );
    if (!res.ok) throw new Error(`Query failed for ${cat}: ${await res.text()}`);
    const rows = await res.json();

    const splitKeys = new Set(
      rows
        .filter((r) => Boolean(r.deputy_or_running_mate_id))
        .map((r) => `${r.election_id}:${r.political_party_id}`)
    );

    const unsplit = rows.filter((r) => !r.deputy_or_running_mate_id);
    const safeDuplicates = unsplit.filter((r) =>
      splitKeys.has(`${r.election_id}:${r.political_party_id}`)
    );
    const uniqueUnsplit = unsplit.filter(
      (r) => !splitKeys.has(`${r.election_id}:${r.political_party_id}`)
    );

    console.log(
      `[${cat}] Total: ${rows.length} | Clean split: ${rows.length - unsplit.length} | Safe duplicates to delete: ${safeDuplicates.length} | Unique unsplit KEPT (zero loss): ${uniqueUnsplit.length}`
    );

    // Delete ONLY verified safe duplicates in small chunks
    const dupCyIds = safeDuplicates.map((r) => r.id);
    for (let i = 0; i < dupCyIds.length; i += 50) {
      const slice = dupCyIds.slice(i, i + 50);
      const delRes = await fetch(
        `${base}/rest/v1/candidacies?id=in.(${slice.join(",")})`,
        { method: "DELETE", headers }
      );
      if (!delRes.ok) {
        console.warn(`  [WARN] Delete chunk failed: ${await delRes.text()}`);
      }
    }

    if (uniqueUnsplit.length > 0) {
      console.log(`  [KEPT] ${uniqueUnsplit.length} unique unsplit ${cat} rows preserved:`);
      for (const u of uniqueUnsplit.slice(0, 5)) {
        console.log(`    - ${u.elections?.title} | ${u.political_parties?.acronym} | ${u.candidates?.full_name}`);
      }
    }
  }

  console.log("==================================================================");
  console.log(" DONE: Zero unique tickets lost.");
  console.log("==================================================================");
}

main().catch((err) => {
  console.error("Deduplication failed:", err.message);
  process.exit(1);
});
