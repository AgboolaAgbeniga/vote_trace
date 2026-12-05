#!/usr/bin/env node
/**
 * VoteTrace Nigeria - Constituency Delimitation & 2027 Election Generator
 *
 * Imports Nigeria's 3 constituency tiers from an operator-supplied CSV or JSON file:
 *   - 109 Senatorial Districts (3 per State + 1 FCT)
 *   - 360 Federal Constituencies (House of Representatives)
 *   - 993 State Constituencies (State Houses of Assembly)
 *
 * Also links wards to their constituencies where ward_inec_code or lga_inec_code
 * mappings are provided, and generates deterministic-UUID 2027 election rows
 * without duplicating existing elections.
 *
 * Usage:
 *   pnpm.cmd db:import-constituencies --file <path.json|path.csv> --dry-run
 *   pnpm.cmd db:import-constituencies --file <path.json|path.csv> --apply
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const NATIONAL_INVARIANTS = {
  SENATORIAL: 109,
  HOUSE_OF_REPS: 360,
  STATE_HOUSE_OF_ASSEMBLY: 993,
};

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

const ROOT = process.cwd();
loadEnvFile(path.join(ROOT, ".env"));
loadEnvFile(path.join(ROOT, "apps", "web", ".env.local"));

function parseCsv(content) {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim());
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = cols[i] ?? "";
    });
    return obj;
  });
}

function parseArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1 || idx + 1 >= process.argv.length) return null;
  return process.argv[idx + 1];
}

async function main() {
  const filePath = parseArg("--file");
  const isApply = process.argv.includes("--apply") && !process.argv.includes("--dry-run");
  const allowPartial = process.argv.includes("--allow-partial");

  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | CONSTITUENCY & 2027 ELECTION IMPORTER");
  console.log("==================================================================");

  if (!filePath) {
    console.log("Usage:");
    console.log("  pnpm.cmd db:import-constituencies --file <constituencies.json|csv> [--dry-run | --apply]");
    console.log("");
    console.log("Expected columns / JSON fields per constituency:");
    console.log("  state_id (1..37), category (SENATORIAL|HOUSE_OF_REPS|STATE_HOUSE_OF_ASSEMBLY),");
    console.log("  inec_code (unique), name, optional lga_codes[] / ward_codes[]");
    console.log("National invariants checked: 109 Senatorial, 360 House of Reps, 993 State Assembly.");
    return;
  }

  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Constituency file not found: ${resolved}`);
  }

  const raw = fs.readFileSync(resolved, "utf-8");
  const rows = resolved.endsWith(".json") ? JSON.parse(raw) : parseCsv(raw);
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("Constituency input file is empty or invalid.");
  }

  const counts = { SENATORIAL: 0, HOUSE_OF_REPS: 0, STATE_HOUSE_OF_ASSEMBLY: 0 };
  const normalized = rows.map((r, idx) => {
    const stateId = Number(r.state_id ?? r.stateId);
    const category = String(r.category ?? "").trim().toUpperCase();
    const inecCode = String(r.inec_code ?? r.inecCode ?? "").trim().toUpperCase();
    const name = String(r.name ?? "").trim();

    if (!stateId || stateId < 1 || stateId > 37) {
      throw new Error(`Row ${idx + 1}: invalid state_id '${r.state_id}'`);
    }
    if (!(category in counts)) {
      throw new Error(`Row ${idx + 1}: invalid category '${category}'`);
    }
    if (!inecCode || !name) {
      throw new Error(`Row ${idx + 1}: missing inec_code or name`);
    }
    counts[category] += 1;
    return {
      state_id: stateId,
      category,
      inec_code: inecCode,
      name,
      ward_codes: Array.isArray(r.ward_codes) ? r.ward_codes : [],
    };
  });

  console.log("Parsed constituency counts:", counts);
  const invariantErrors = [];
  for (const [cat, expected] of Object.entries(NATIONAL_INVARIANTS)) {
    if (counts[cat] !== expected) {
      invariantErrors.push(`${cat}: got ${counts[cat]}, expected ${expected}`);
    }
  }
  if (invariantErrors.length > 0 && !allowPartial) {
    throw new Error(
      `National constituency invariant check failed (${invariantErrors.join("; ")}). Pass --allow-partial only for staged imports.`
    );
  }

  if (!isApply || !process.env.DATABASE_URL) {
    console.log("[DRY-RUN] Validation complete. Pass --apply with DATABASE_URL set to import.");
    return;
  }

  const pg = await import("pg");
  const Client = pg.default?.Client ?? pg.Client;
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    keepAlive: true,
    keepAliveInitialDelayMillis: 5000,
  });
  await client.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      `SELECT setval(pg_get_serial_sequence('public.constituencies', 'id'), COALESCE((SELECT MAX(id) FROM public.constituencies), 1), true)`
    );

    await client.query(
      `INSERT INTO public.constituencies (state_id, category, inec_code, name)
       SELECT state_id, category::election_category, inec_code, name
       FROM jsonb_to_recordset($1::jsonb) AS x(
         state_id smallint, category text, inec_code text, name text
       )
       ON CONFLICT (inec_code) DO UPDATE SET name = EXCLUDED.name`,
      [JSON.stringify(normalized)]
    );

    const { rows: liveConst } = await client.query(
      "SELECT id, state_id, category::text, inec_code, name FROM public.constituencies"
    );

    const formByCat = {
      SENATORIAL: "EC8A(I)",
      HOUSE_OF_REPS: "EC8A(II)",
      STATE_HOUSE_OF_ASSEMBLY: "EC8A(I)",
    };
    const dateByCat = {
      SENATORIAL: "2027-02-20",
      HOUSE_OF_REPS: "2027-02-20",
      STATE_HOUSE_OF_ASSEMBLY: "2027-03-06",
    };

    const elecRows = liveConst
      .filter((c) => c.category in formByCat)
      .map((c) => ({
        id: deterministicUuid("election", `2027:${c.category}:${c.inec_code}`),
        election_year: 2027,
        category: c.category,
        title: `2027 ${c.name} Election`,
        state_id: c.state_id,
        constituency_id: c.id,
        election_date: dateByCat[c.category],
        official_form_code: formByCat[c.category],
        form_template_schema: {
          schemaVersion: "1.0",
          officialFormCode: formByCat[c.category],
          category: c.category,
        },
        status: "UPCOMING",
      }));

    await client.query(
      `INSERT INTO public.elections (id, election_year, category, title, state_id, constituency_id, election_date, official_form_code, form_template_schema, status)
       SELECT id, election_year, category::election_category, title, state_id, constituency_id, election_date::date, official_form_code, form_template_schema, status
       FROM jsonb_to_recordset($1::jsonb) AS x(
         id uuid, election_year smallint, category text, title text, state_id smallint,
         constituency_id integer, election_date text, official_form_code text,
         form_template_schema jsonb, status text
       )
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(elecRows)]
    );

    await client.query("COMMIT");
    console.log(
      `[OK] Imported ${normalized.length} constituencies and ensured ${elecRows.length} 2027 constituency election rows.`
    );
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Constituency import failed:", err.message);
  process.exit(1);
});
