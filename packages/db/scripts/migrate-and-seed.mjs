#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Automated PostgreSQL / Self-Hosted Supabase Bootstrap Runner
 *
 * Usage:
 *   Set DATABASE_URL in .env / environment (e.g. via SSH tunnel to OVHcloud VPS),
 *   then run: pnpm.cmd db:bootstrap
 *
 * Requires 'pg' when executing against a live Postgres server (installed in @votetrace/db
 * or dynamically imported). Supports '--dry-run' right now with zero DB connection to
 * validate SQL migration files and seed payload structure!
 */

import fs from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "../../..");
const migrationsDir = path.join(repoRoot, "packages/db/migrations");
const seedPath = path.join(repoRoot, "packages/db/seed/nigeria-electoral-seed.json");

const MIGRATION_FILES = [
  "0001_votetrace_core.sql",
  "0002_hardening.sql",
  "0003_retention_and_holds.sql",
];

const isDryRun = process.argv.includes("--dry-run") || !process.env.DATABASE_URL;

async function main() {
  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | DATABASE MIGRATION & INEC SEED BOOTSTRAP");
  console.log("==================================================================");

  // 1. Validate SQL migrations & Seed JSON exist and parse cleanly
  const migrations = MIGRATION_FILES.map((name) => {
    const fullPath = path.join(migrationsDir, name);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Missing migration file: ${fullPath}`);
    }
    const sql = fs.readFileSync(fullPath, "utf-8");
    return { name, fullPath, sql, bytes: Buffer.byteLength(sql, "utf-8") };
  });

  const seed = JSON.parse(fs.readFileSync(seedPath, "utf-8"));

  console.log(`Loaded ${migrations.length} SQL migrations:`);
  for (const m of migrations) {
    console.log(`  - ${m.name} (${m.bytes.toLocaleString()} bytes)`);
  }
  console.log(
    `Loaded INEC seed dataset (${seed.states.length} States+FCT, ${seed.politicalParties.length} Parties, ${seed.pollingUnits.length} sample PUs, ${seed.candidacies.length} versioned candidacies).`
  );

  if (isDryRun) {
    console.log("------------------------------------------------------------------");
    console.log(
      " MODE: DRY-RUN VALIDATION (DATABASE_URL not set or --dry-run passed)."
    );
    console.log(
      " Once your OVHcloud Self-Hosted Supabase is live, set DATABASE_URL"
    );
    console.log(" and re-run 'pnpm.cmd db:bootstrap' to apply all migrations & seed.");
    console.log("==================================================================");
    return;
  }

  let pg;
  try {
    pg = await import("pg");
  } catch {
    console.error(
      "Missing 'pg' driver. Run 'pnpm.cmd add -D pg --filter @votetrace/db' before connecting to DATABASE_URL."
    );
    process.exit(1);
  }

  const Client = pg.default?.Client ?? pg.Client;
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.schema_migrations (
        filename TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);

    for (const m of migrations) {
      const check = await client.query(
        "SELECT 1 FROM public.schema_migrations WHERE filename = $1",
        [m.name]
      );
      if (check.rowCount && check.rowCount > 0) {
        console.log(`  [SKIP] ${m.name} already applied.`);
        continue;
      }

      console.log(`  [APPLY] Running ${m.name}...`);
      await client.query("BEGIN");
      try {
        await client.query(m.sql);
        await client.query(
          "INSERT INTO public.schema_migrations(filename) VALUES ($1)",
          [m.name]
        );
        await client.query("COMMIT");
        console.log(`  [OK] Applied ${m.name}`);
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      }
    }

    // Upsert core Phase 1 States & Registered Political Parties
    console.log("  [SEED] Upserting 36 States + FCT & 18 Political Parties...");
    await client.query("BEGIN");
    for (const s of seed.states) {
      await client.query(
        `INSERT INTO public.states (id, inec_code, name, capital, geopolitical_zone, official_lga_count, official_ward_count, official_pu_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO UPDATE SET
           official_lga_count = EXCLUDED.official_lga_count,
           official_ward_count = EXCLUDED.official_ward_count,
           official_pu_count = EXCLUDED.official_pu_count`,
        [
          s.id,
          s.inecCode,
          s.name,
          s.capital,
          s.geopoliticalZone,
          s.officialLgaCount,
          s.officialWardCount,
          s.officialPuCount,
        ]
      );
    }

    for (const p of seed.politicalParties) {
      await client.query(
        `INSERT INTO public.political_parties (id, acronym, name, registration_status, official_website, registration_info)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (acronym) DO NOTHING`,
        [
          p.id,
          p.acronym,
          p.name,
          p.registrationStatus,
          p.officialWebsite ?? null,
          JSON.stringify({
            foundedYear: p.foundedYear,
            headquarters: p.headquarters,
            historicalNotes: p.historicalNotes,
          }),
        ]
      );
    }
    await client.query("COMMIT");
    console.log("  [OK] Phase 1 master reference tables seeded.");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});
