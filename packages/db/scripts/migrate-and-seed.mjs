#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Automated PostgreSQL / Self-Hosted Supabase Bootstrap Runner
 *
 * Automatically reads DATABASE_URL from process.env, apps/web/.env.local, or root .env.
 * Usage:
 *   pnpm.cmd db:bootstrap              (applies migrations 0001-0003 + seeds Phase 1 INEC data)
 *   pnpm.cmd db:bootstrap --dry-run    (validates SQL files & seed JSON without connecting)
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Generates a deterministic RFC 4122 UUID from a stable namespace + key so
 * repeated runs of 'pnpm.cmd db:bootstrap' remain 100% idempotent.
 */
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

const repoRoot = path.resolve(import.meta.dirname, "../../..");
const migrationsDir = path.join(repoRoot, "packages/db/migrations");
const seedPath = path.join(repoRoot, "packages/db/seed/nigeria-electoral-seed.json");

const MIGRATION_FILES = [
  "0001_votetrace_core.sql",
  "0002_hardening.sql",
  "0003_retention_and_holds.sql",
];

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
    if (!process.env[key] && val) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(repoRoot, "apps/web/.env.local"));
loadEnvFile(path.join(repoRoot, ".env"));

const isDryRun = process.argv.includes("--dry-run") || !process.env.DATABASE_URL;

async function main() {
  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | DATABASE MIGRATION & INEC SEED BOOTSTRAP");
  console.log("==================================================================");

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
    `Loaded INEC seed dataset (${seed.states.length} States+FCT, ${seed.constituencies.length} Constituencies, ${seed.localGovernments.length} sample LGAs, ${seed.wards.length} sample Wards, ${seed.pollingUnits.length} sample PUs, ${seed.politicalParties.length} Parties, ${seed.elections.length} Elections, ${seed.candidacies.length} versioned candidacies).`
  );

  if (isDryRun) {
    console.log("------------------------------------------------------------------");
    console.log(
      " MODE: DRY-RUN VALIDATION (DATABASE_URL not set or --dry-run passed)."
    );
    console.log(
      " Set DATABASE_URL in apps/web/.env.local (or root .env) and run"
    );
    console.log(" 'pnpm.cmd db:bootstrap' to apply all migrations and seed data.");
    console.log("==================================================================");
    return;
  }

  const pg = await import("pg");
  const Client = pg.default?.Client ?? pg.Client;

  // Safely parse DATABASE_URL even if POSTGRES_PASSWORD contains unencoded @, #, /, ?, or %
  function buildClientConfig(rawUrl) {
    const stripped = rawUrl.trim().replace(/^postgres(?:ql)?:\/\//i, "");
    const atIdx = stripped.lastIndexOf("@");
    if (atIdx === -1) return { connectionString: rawUrl };

    const authPart = stripped.slice(0, atIdx);
    const hostPart = stripped.slice(atIdx + 1);
    const colonIdx = authPart.indexOf(":");
    const user = colonIdx === -1 ? authPart : authPart.slice(0, colonIdx);
    let password = colonIdx === -1 ? "" : authPart.slice(colonIdx + 1);
    try {
      password = decodeURIComponent(password);
    } catch {
      // Keep literal password if it contains raw '%' characters
    }

    const slashIdx = hostPart.indexOf("/");
    const hostPort = slashIdx === -1 ? hostPart : hostPart.slice(0, slashIdx);
    const database =
      slashIdx === -1
        ? "postgres"
        : hostPart.slice(slashIdx + 1).split("?")[0] || "postgres";

    const portColon = hostPort.lastIndexOf(":");
    const host = portColon === -1 ? hostPort : hostPort.slice(0, portColon);
    const port =
      portColon === -1 ? 5432 : Number(hostPort.slice(portColon + 1)) || 5432;

    return { host, port, user, password, database };
  }

  const client = new Client(buildClientConfig(process.env.DATABASE_URL));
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

    console.log("  [SEED] Upserting Phase 1 INEC master reference tables...");
    await client.query("BEGIN");
    try {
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

      for (const c of seed.constituencies) {
        await client.query(
          `INSERT INTO public.constituencies (id, state_id, category, inec_code, name)
           VALUES ($1, $2, $3::election_category, $4, $5)
           ON CONFLICT (id) DO NOTHING`,
          [c.id, c.stateId, c.category, c.inecCode, c.name]
        );
      }

      for (const l of seed.localGovernments) {
        await client.query(
          `INSERT INTO public.local_governments (id, state_id, inec_code, name, official_ward_count, official_pu_count)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO NOTHING`,
          [l.id, l.stateId, l.inecCode, l.name, l.officialWardCount, l.officialPuCount]
        );
      }

      for (const w of seed.wards) {
        await client.query(
          `INSERT INTO public.wards (id, local_government_id, senatorial_constituency_id, federal_constituency_id, state_constituency_id, inec_code, name)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (id) DO NOTHING`,
          [
            w.id,
            w.localGovernmentId,
            w.senatorialConstituencyId ?? null,
            w.federalConstituencyId ?? null,
            w.stateConstituencyId ?? null,
            w.inecCode,
            w.name,
          ]
        );
      }

      for (const pu of seed.pollingUnits) {
        await client.query(
          `INSERT INTO public.polling_units (state_id, local_government_id, ward_id, pu_code, legacy_pu_code, name, address_description, registered_voters, location, is_active, historical_boundary_notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8,
             CASE WHEN $9::double precision IS NOT NULL AND $10::double precision IS NOT NULL
               THEN ST_SetSRID(ST_MakePoint($10::double precision, $9::double precision), 4326)::geography
               ELSE NULL END,
             $11, $12::jsonb)
           ON CONFLICT (pu_code) DO NOTHING`,
          [
            pu.stateId,
            pu.localGovernmentId,
            pu.wardId,
            pu.puCode,
            pu.legacyPuCode ?? null,
            pu.name,
            pu.addressDescription,
            pu.registeredVoters,
            pu.latitude ?? null,
            pu.longitude ?? null,
            pu.isActive,
            JSON.stringify(pu.historicalBoundaryNotes ?? []),
          ]
        );
      }

      for (const p of seed.politicalParties) {
        await client.query(
          `INSERT INTO public.political_parties (id, acronym, name, registration_status, official_website, registration_info)
           VALUES ($1, $2, $3, $4, $5, $6::jsonb)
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

      for (const e of seed.elections) {
        const elecUuid = deterministicUuid("election", e.id);
        await client.query(
          `INSERT INTO public.elections (id, election_year, category, title, state_id, constituency_id, election_date, official_form_code, form_template_schema, status)
           VALUES ($1, $2, $3::election_category, $4, $5, $6, $7::date, $8, $9::jsonb, $10)
           ON CONFLICT (id) DO NOTHING`,
          [
            elecUuid,
            e.electionYear,
            e.category,
            e.title,
            e.stateId ?? null,
            e.constituencyId ?? null,
            e.electionDate,
            e.officialFormCode,
            JSON.stringify({
              schemaVersion: "1.0",
              officialFormCode: e.officialFormCode,
              category: e.category,
              requiresWordsAndFiguresOnOcr: true,
            }),
            e.status,
          ]
        );
      }

      for (const c of seed.candidates) {
        const candUuid = deterministicUuid("candidate", c.id);
        await client.query(
          `INSERT INTO public.candidates (id, full_name, educational_qualifications)
           VALUES ($1, $2, $3::jsonb)
           ON CONFLICT (id) DO NOTHING`,
          [candUuid, c.fullName, JSON.stringify(c.qualifications ?? [])]
        );
      }

      // First pass: insert candidacies without superseded_by_id FK, then link superseded pointers
      for (const cy of seed.candidacies) {
        const cyUuid = deterministicUuid("candidacy", cy.id);
        const elecUuid = deterministicUuid("election", cy.electionId);
        const candUuid = deterministicUuid("candidate", cy.candidateId);
        const deputyUuid = cy.deputyOrRunningMateId
          ? deterministicUuid("candidate", cy.deputyOrRunningMateId)
          : null;

        await client.query(
          `INSERT INTO public.candidacies (id, election_id, political_party_id, candidate_id, deputy_or_running_mate_id, position_title, version_number, is_current, candidacy_status, source_document_url, publication_date, change_reason)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::date, $12)
           ON CONFLICT (id) DO NOTHING`,
          [
            cyUuid,
            elecUuid,
            cy.politicalPartyId,
            candUuid,
            deputyUuid,
            cy.positionTitle,
            cy.versionNumber,
            cy.isCurrent,
            cy.candidacyStatus,
            cy.sourceDocumentUrl,
            cy.publicationDate,
            cy.changeReason ?? null,
          ]
        );
      }

      for (const cy of seed.candidacies) {
        if (!cy.supersededById) continue;
        await client.query(
          `UPDATE public.candidacies SET superseded_by_id = $1 WHERE id = $2 AND superseded_by_id IS NULL`,
          [
            deterministicUuid("candidacy", cy.supersededById),
            deterministicUuid("candidacy", cy.id),
          ]
        );
      }

      await client.query("COMMIT");
      console.log("  [OK] Phase 1 master reference tables & 2027 elections seeded.");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    }

    // Print live row-count verification
    const tables = [
      "states",
      "constituencies",
      "local_governments",
      "wards",
      "polling_units",
      "political_parties",
      "elections",
      "candidates",
      "candidacies",
    ];
    console.log("------------------------------------------------------------------");
    console.log(" LIVE POSTGRESQL ROW-COUNT VERIFICATION:");
    for (const t of tables) {
      const r = await client.query(`SELECT count(*)::int AS c FROM public.${t}`);
      console.log(`  - public.${t}: ${r.rows[0].c}`);
    }
    console.log("==================================================================");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});
