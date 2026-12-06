#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Phase 9 Read-Only 2027 INEC Database Readiness Auditor
 *
 * Strictly read-only (GET / HEAD): verifies live OVHcloud Supabase PostgreSQL
 * invariants ahead of pilot and Election Day without modifying any data.
 *
 * Usage:
 *   pnpm.cmd db:verify-readiness
 *   pnpm.cmd db:verify-readiness --dry-run
 */

import fs from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "../../..");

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
    if (!process.env[key] && val) process.env[key] = val;
  }
}

loadEnvFile(path.join(repoRoot, "apps/web/.env.local"));
loadEnvFile(path.join(repoRoot, ".env"));

const isDryRun =
  process.argv.includes("--dry-run") ||
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  !process.env.SUPABASE_SERVICE_ROLE_KEY;

async function getExactCount(baseUrl, key, tableQuery) {
  const url = `${baseUrl.replace(/\/$/, "")}/rest/v1/${tableQuery}`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "count=exact",
      Range: "0-0",
    },
  });
  const contentRange = res.headers.get("content-range") || "";
  const totalStr = contentRange.includes("/") ? contentRange.split("/")[1] : null;
  const count = totalStr && /^\d+$/.test(totalStr) ? Number(totalStr) : null;
  return { status: res.status, ok: res.ok, count };
}

async function main() {
  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | 2027 STATUTORY READINESS AUDITOR (READ-ONLY)");
  console.log("==================================================================");

  if (isDryRun) {
    console.log("[DRY-RUN] Readiness checks configured:");
    console.log("  - Geography invariants: 37 States+FCT, 774 LGAs, 8,809 Wards, 176,846 PUs");
    console.log("  - Party & 2027 Candidate invariants: >=18 parties, live 2027 candidacies");
    console.log("  - Schema endpoints: migrations 0001 through 0007 (including verify_audit_events_chain)");
    console.log("==================================================================");
    return;
  }

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const checks = [
    { name: "states", query: "states?select=id", expectedExact: 37 },
    { name: "local_governments", query: "local_governments?select=id", expectedExact: 774 },
    { name: "wards", query: "wards?select=id", expectedExact: 8809 },
    { name: "polling_units", query: "polling_units?select=id", expectedExact: 176846 },
    { name: "political_parties", query: "political_parties?select=id", expectedMin: 18 },
    { name: "elections (2027)", query: "elections?select=id&election_year=eq.2027", expectedMin: 1 },
    { name: "candidacies (current)", query: "candidacies?select=id&is_current=eq.true", expectedMin: 1000 },
    { name: "source_documents (0005)", query: "source_documents?select=id", expectedMin: 1 },
    { name: "official_inec_results (0006)", query: "official_inec_results?select=id", expectedMin: 0 },
    { name: "collation_records (0006)", query: "collation_records?select=id,document_version,published_at", expectedMin: 0 },
    { name: "discrepancy_reports (0006)", query: "discrepancy_reports?select=id", expectedMin: 0 },
    { name: "integrity_checkpoints (0007)", query: "integrity_checkpoints?select=id", expectedMin: 0, optionalUntil0007: true },
  ];

  let hardFailures = 0;
  let warnings = 0;

  for (const c of checks) {
    const res = await getExactCount(baseUrl, serviceKey, c.query);
    if (!res.ok) {
      if (c.optionalUntil0007) {
        warnings += 1;
        console.log(`  [WARN] ${c.name}: HTTP ${res.status} (apply migration 0007 via pnpm.cmd db:migrate)`);
      } else {
        hardFailures += 1;
        console.log(`  [FAIL] ${c.name}: HTTP ${res.status}`);
      }
      continue;
    }

    const passExact =
      c.expectedExact === undefined || res.count === c.expectedExact;
    const passMin =
      c.expectedMin === undefined || (res.count !== null && res.count >= c.expectedMin);

    if (passExact && passMin) {
      console.log(`  [PASS] ${c.name}: ${res.count?.toLocaleString() ?? "OK"}`);
    } else {
      hardFailures += 1;
      console.log(
        `  [FAIL] ${c.name}: got ${res.count}, expected ${
          c.expectedExact ?? `>= ${c.expectedMin}`
        }`
      );
    }
  }

  // Check verify_audit_events_chain RPC (0007)
  const rpcRes = await fetch(
    `${baseUrl.replace(/\/$/, "")}/rest/v1/rpc/verify_audit_events_chain`,
    {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_limit: 5000 }),
    }
  );
  if (rpcRes.ok) {
    const chain = await rpcRes.json();
    console.log(
      `  [${chain.is_valid ? "PASS" : "FAIL"}] verify_audit_events_chain: valid=${chain.is_valid}, verified_rows=${chain.verified_rows}`
    );
    if (!chain.is_valid) hardFailures += 1;
  } else {
    warnings += 1;
    console.log(
      `  [WARN] verify_audit_events_chain RPC: HTTP ${rpcRes.status} (apply migration 0007 via pnpm.cmd db:migrate)`
    );
  }

  console.log("==================================================================");
  console.log(` READINESS SUMMARY: ${hardFailures} failures, ${warnings} warnings`);
  console.log("==================================================================");
  if (hardFailures > 0) process.exit(1);
}

main().catch((err) => {
  console.error("Readiness audit failed:", err.message);
  process.exit(1);
});
