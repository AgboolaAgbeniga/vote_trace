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

const MIGRATION_FILES = fs
  .readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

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
const isMigrateOnly = process.argv.includes("--migrate-only");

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

    return {
      host,
      port,
      user,
      password,
      database,
      keepAlive: true,
      keepAliveInitialDelayMillis: 5000,
    };
  }

  const client = new Client(buildClientConfig(process.env.DATABASE_URL));
  client.on("error", (err) => {
    console.error("PostgreSQL client error:", err.message);
  });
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

    if (isMigrateOnly) {
      console.log("  [SKIP] --migrate-only passed: skipping sample seed dataset.");
    } else {
    console.log("  [SEED] Upserting Phase 1 INEC master reference tables (batched)...");
    await client.query("BEGIN");
    try {
      await client.query(
        `INSERT INTO public.states (id, inec_code, name, capital, geopolitical_zone, official_lga_count, official_ward_count, official_pu_count)
         SELECT id, inec_code, name, capital, geopolitical_zone, official_lga_count, official_ward_count, official_pu_count
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id integer, inec_code text, name text, capital text, geopolitical_zone text,
           official_lga_count integer, official_ward_count integer, official_pu_count integer
         )
         ON CONFLICT (id) DO UPDATE SET
           official_lga_count = EXCLUDED.official_lga_count,
           official_ward_count = EXCLUDED.official_ward_count,
           official_pu_count = EXCLUDED.official_pu_count`,
        [
          JSON.stringify(
            seed.states.map((s) => ({
              id: s.id,
              inec_code: s.inecCode,
              name: s.name,
              capital: s.capital,
              geopolitical_zone: s.geopoliticalZone,
              official_lga_count: s.officialLgaCount,
              official_ward_count: s.officialWardCount,
              official_pu_count: s.officialPuCount,
            }))
          ),
        ]
      );

      await client.query(
        `INSERT INTO public.constituencies (id, state_id, category, inec_code, name)
         SELECT id, state_id, category::election_category, inec_code, name
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id integer, state_id integer, category text, inec_code text, name text
         )
         ON CONFLICT (id) DO NOTHING`,
        [
          JSON.stringify(
            seed.constituencies.map((c) => ({
              id: c.id,
              state_id: c.stateId,
              category: c.category,
              inec_code: c.inecCode,
              name: c.name,
            }))
          ),
        ]
      );

      await client.query(
        `INSERT INTO public.local_governments (id, state_id, inec_code, name, official_ward_count, official_pu_count)
         SELECT id, state_id, inec_code, name, official_ward_count, official_pu_count
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id integer, state_id integer, inec_code text, name text,
           official_ward_count integer, official_pu_count integer
         )
         ON CONFLICT (id) DO NOTHING`,
        [
          JSON.stringify(
            seed.localGovernments.map((l) => ({
              id: l.id,
              state_id: l.stateId,
              inec_code: l.inecCode,
              name: l.name,
              official_ward_count: l.officialWardCount,
              official_pu_count: l.officialPuCount,
            }))
          ),
        ]
      );

      await client.query(
        `INSERT INTO public.wards (id, local_government_id, senatorial_constituency_id, federal_constituency_id, state_constituency_id, inec_code, name)
         SELECT id, local_government_id, senatorial_constituency_id, federal_constituency_id, state_constituency_id, inec_code, name
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id integer, local_government_id integer, senatorial_constituency_id integer,
           federal_constituency_id integer, state_constituency_id integer, inec_code text, name text
         )
         ON CONFLICT (id) DO NOTHING`,
        [
          JSON.stringify(
            seed.wards.map((w) => ({
              id: w.id,
              local_government_id: w.localGovernmentId,
              senatorial_constituency_id: w.senatorialConstituencyId ?? null,
              federal_constituency_id: w.federalConstituencyId ?? null,
              state_constituency_id: w.stateConstituencyId ?? null,
              inec_code: w.inecCode,
              name: w.name,
            }))
          ),
        ]
      );

      await client.query(
        `INSERT INTO public.polling_units (state_id, local_government_id, ward_id, pu_code, legacy_pu_code, name, address_description, registered_voters, location, is_active, historical_boundary_notes)
         SELECT state_id, local_government_id, ward_id, pu_code, legacy_pu_code, name, address_description, registered_voters,
           CASE WHEN latitude IS NOT NULL AND longitude IS NOT NULL
             THEN ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
             ELSE NULL END,
           is_active, COALESCE(historical_boundary_notes, '[]'::jsonb)
         FROM jsonb_to_recordset($1::jsonb) AS x(
           state_id integer, local_government_id integer, ward_id integer, pu_code text,
           legacy_pu_code text, name text, address_description text, registered_voters integer,
           latitude double precision, longitude double precision, is_active boolean,
           historical_boundary_notes jsonb
         )
         ON CONFLICT (pu_code) DO NOTHING`,
        [
          JSON.stringify(
            seed.pollingUnits.map((pu) => ({
              state_id: pu.stateId,
              local_government_id: pu.localGovernmentId,
              ward_id: pu.wardId,
              pu_code: pu.puCode,
              legacy_pu_code: pu.legacyPuCode ?? null,
              name: pu.name,
              address_description: pu.addressDescription,
              registered_voters: pu.registeredVoters,
              latitude: pu.latitude ?? null,
              longitude: pu.longitude ?? null,
              is_active: pu.isActive,
              historical_boundary_notes: pu.historicalBoundaryNotes ?? [],
            }))
          ),
        ]
      );

      await client.query(
        `INSERT INTO public.political_parties (id, acronym, name, registration_status, official_website, registration_info)
         SELECT id, acronym, name, registration_status, official_website, registration_info
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id integer, acronym text, name text, registration_status text,
           official_website text, registration_info jsonb
         )
         ON CONFLICT (acronym) DO NOTHING`,
        [
          JSON.stringify(
            seed.politicalParties.map((p) => ({
              id: p.id,
              acronym: p.acronym,
              name: p.name,
              registration_status: p.registrationStatus,
              official_website: p.officialWebsite ?? null,
              registration_info: {
                foundedYear: p.foundedYear,
                headquarters: p.headquarters,
                historicalNotes: p.historicalNotes,
              },
            }))
          ),
        ]
      );

      await client.query(
        `INSERT INTO public.elections (id, election_year, category, title, state_id, constituency_id, election_date, official_form_code, form_template_schema, status)
         SELECT id, election_year, category::election_category, title, state_id, constituency_id, election_date::date, official_form_code, form_template_schema, status
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id uuid, election_year integer, category text, title text, state_id integer,
           constituency_id integer, election_date text, official_form_code text,
           form_template_schema jsonb, status text
         )
         ON CONFLICT (id) DO NOTHING`,
        [
          JSON.stringify(
            seed.elections.map((e) => ({
              id: deterministicUuid("election", e.id),
              election_year: e.electionYear,
              category: e.category,
              title: e.title,
              state_id: e.stateId ?? null,
              constituency_id: e.constituencyId ?? null,
              election_date: e.electionDate,
              official_form_code: e.officialFormCode,
              form_template_schema: {
                schemaVersion: "1.0",
                officialFormCode: e.officialFormCode,
                category: e.category,
                requiresWordsAndFiguresOnOcr: true,
              },
              status: e.status,
            }))
          ),
        ]
      );

      await client.query(
        `INSERT INTO public.candidates (id, full_name, educational_qualifications)
         SELECT id, full_name, educational_qualifications
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id uuid, full_name text, educational_qualifications jsonb
         )
         ON CONFLICT (id) DO NOTHING`,
        [
          JSON.stringify(
            seed.candidates.map((c) => ({
              id: deterministicUuid("candidate", c.id),
              full_name: c.fullName,
              educational_qualifications: c.qualifications ?? [],
            }))
          ),
        ]
      );

      // First pass: insert candidacies without superseded_by_id FK, then link superseded pointers
      await client.query(
        `INSERT INTO public.candidacies (id, election_id, political_party_id, candidate_id, deputy_or_running_mate_id, position_title, version_number, is_current, candidacy_status, source_document_url, publication_date, change_reason)
         SELECT id, election_id, political_party_id, candidate_id, deputy_or_running_mate_id, position_title, version_number, is_current, candidacy_status, source_document_url, publication_date::date, change_reason
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id uuid, election_id uuid, political_party_id integer, candidate_id uuid,
           deputy_or_running_mate_id uuid, position_title text, version_number integer,
           is_current boolean, candidacy_status text, source_document_url text,
           publication_date text, change_reason text
         )
         ON CONFLICT (id) DO NOTHING`,
        [
          JSON.stringify(
            seed.candidacies.map((cy) => ({
              id: deterministicUuid("candidacy", cy.id),
              election_id: deterministicUuid("election", cy.electionId),
              political_party_id: cy.politicalPartyId,
              candidate_id: deterministicUuid("candidate", cy.candidateId),
              deputy_or_running_mate_id: cy.deputyOrRunningMateId
                ? deterministicUuid("candidate", cy.deputyOrRunningMateId)
                : null,
              position_title: cy.positionTitle,
              version_number: cy.versionNumber,
              is_current: cy.isCurrent,
              candidacy_status: cy.candidacyStatus,
              source_document_url: cy.sourceDocumentUrl,
              publication_date: cy.publicationDate,
              change_reason: cy.changeReason ?? null,
            }))
          ),
        ]
      );

      const supersededLinks = seed.candidacies
        .filter((cy) => Boolean(cy.supersededById))
        .map((cy) => ({
          id: deterministicUuid("candidacy", cy.id),
          superseded_by_id: deterministicUuid("candidacy", cy.supersededById),
        }));

      if (supersededLinks.length > 0) {
        await client.query(
          `UPDATE public.candidacies AS c
           SET superseded_by_id = x.superseded_by_id
           FROM jsonb_to_recordset($1::jsonb) AS x(id uuid, superseded_by_id uuid)
           WHERE c.id = x.id AND c.superseded_by_id IS NULL`,
          [JSON.stringify(supersededLinks)]
        );
      }

      await client.query("COMMIT");
      console.log("  [OK] Phase 1 master reference tables & 2027 elections seeded.");
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    }
    }

    // Print live row-count verification in one round-trip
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
    const unionSql = tables
      .map((t) => `SELECT '${t}' AS tbl, count(*)::int AS c FROM public.${t}`)
      .join(" UNION ALL ");
    const counts = await client.query(unionSql);
    console.log("------------------------------------------------------------------");
    console.log(" LIVE POSTGRESQL ROW-COUNT VERIFICATION:");
    for (const row of counts.rows) {
      console.log(`  - public.${row.tbl}: ${row.c}`);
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
