#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Constituency Delimitation & 2027 Per-Constituency Election Importer
 *
 * Imports Nigeria's 3 legislative constituency tiers (default: nigeria-constituencies-2027.json):
 *   - 109 Senatorial Districts (3 per State + 1 FCT)
 *   - 360 Federal Constituencies (House of Representatives)
 *   - 991+ State Constituencies (State Houses of Assembly)
 *
 * Supports PostgREST HTTP (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY, no SSH
 * tunnel needed) as well as direct PostgreSQL (DATABASE_URL). Links wards via `lga_codes[]`
 * / `ward_codes[]` and creates deterministic-UUID per-constituency 2027 `elections` rows.
 *
 * Usage:
 *   pnpm.cmd db:import-constituencies --dry-run
 *   pnpm.cmd db:import-constituencies --apply
 *   pnpm.cmd db:import-constituencies --file <custom.json|csv> --apply
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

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

function parseArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1 || idx + 1 >= process.argv.length) return fallback;
  return process.argv[idx + 1];
}

async function restSelectAll(baseUrl, headers, table, select, pageSize = 1000) {
  const all = [];
  for (let offset = 0; ; offset += pageSize) {
    const url = `${baseUrl}/rest/v1/${table}?select=${encodeURIComponent(select)}&limit=${pageSize}&offset=${offset}`;
    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`PostgREST select failed on ${table}: ${res.status} ${await res.text()}`);
    }
    const batch = await res.json();
    all.push(...batch);
    if (batch.length < pageSize) break;
  }
  return all;
}

async function restUpsert(baseUrl, headers, table, rows, onConflict, chunkSize = 250) {
  let total = 0;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const slice = rows.slice(i, i + chunkSize);
    const url = `${baseUrl}/rest/v1/${table}${onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : ""}`;
    let ok = false;
    let lastErr = null;
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            ...headers,
            Prefer: "resolution=merge-duplicates,return=minimal",
          },
          body: JSON.stringify(slice),
        });
        if (res.ok) {
          ok = true;
          break;
        }
        lastErr = new Error(
          `PostgREST upsert failed on ${table} (batch ${i}): ${res.status} ${await res.text()}`
        );
        if (res.status < 500 && res.status !== 429 && res.status !== 408) break;
      } catch (err) {
        lastErr = err;
      }
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
    if (!ok) throw lastErr;
    total += slice.length;
  }
  return total;
}

function buildElectionRows(liveConst) {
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
  const labelByCat = {
    SENATORIAL: "Senatorial District",
    HOUSE_OF_REPS: "House of Representatives",
    STATE_HOUSE_OF_ASSEMBLY: "State House of Assembly",
  };

  return liveConst
    .filter((c) => c.category in formByCat)
    .map((c) => ({
      id: deterministicUuid("election", `2027:${c.category}:${c.inec_code}`),
      election_year: 2027,
      category: c.category,
      title: `2027 ${c.name} ${labelByCat[c.category]} Election`,
      state_id: c.state_id,
      constituency_id: c.id,
      election_date: dateByCat[c.category],
      official_form_code: formByCat[c.category],
      form_template_schema: {
        schemaVersion: "1.0",
        officialFormCode: formByCat[c.category],
        category: c.category,
        constituencyCode: c.inec_code,
      },
      status: "UPCOMING",
    }));
}

async function applyViaPostgrest(normalized) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };

  const existing = await restSelectAll(supabaseUrl, headers, "constituencies", "id,inec_code");
  const idByCode = new Map(existing.map((c) => [c.inec_code.toUpperCase(), c.id]));
  let nextId = existing.reduce((m, c) => Math.max(m, Number(c.id) || 0), 0) + 1;

  const upsertPayload = normalized.map((c) => {
    let id = idByCode.get(c.inec_code);
    if (!id) {
      id = nextId++;
      idByCode.set(c.inec_code, id);
    }
    return {
      id,
      state_id: c.state_id,
      category: c.category,
      inec_code: c.inec_code,
      name: c.name,
    };
  });

  await restUpsert(supabaseUrl, headers, "constituencies", upsertPayload, "inec_code");
  const liveConst = await restSelectAll(
    supabaseUrl,
    headers,
    "constituencies",
    "id,state_id,category,inec_code,name"
  );
  const liveIdByCode = new Map(liveConst.map((c) => [c.inec_code.toUpperCase(), c.id]));

  // Link wards via LGA codes (federal_constituency_id, state_constituency_id, senatorial_constituency_id)
  const lgas = await restSelectAll(supabaseUrl, headers, "local_governments", "id,inec_code");
  const lgaIdByCode = new Map(lgas.map((l) => [l.inec_code.toUpperCase(), l.id]));

  const fkColByCat = {
    SENATORIAL: "senatorial_constituency_id",
    HOUSE_OF_REPS: "federal_constituency_id",
    STATE_HOUSE_OF_ASSEMBLY: "state_constituency_id",
  };

  let wardLgaUpdates = 0;
  for (const row of normalized) {
    const cid = liveIdByCode.get(row.inec_code);
    const fkCol = fkColByCat[row.category];
    if (!cid || !fkCol || !row.lga_codes.length) continue;
    const lgaIds = row.lga_codes
      .map((code) => lgaIdByCode.get(String(code).toUpperCase()))
      .filter(Boolean);
    if (lgaIds.length === 0) continue;

    const patchUrl = `${supabaseUrl}/rest/v1/wards?local_government_id=in.(${lgaIds.join(",")})`;
    const res = await fetch(patchUrl, {
      method: "PATCH",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({ [fkCol]: cid }),
    });
    if (res.ok) wardLgaUpdates += lgaIds.length;
  }

  const elecRows = buildElectionRows(liveConst);
  await restUpsert(supabaseUrl, headers, "elections", elecRows, "id");

  console.log(
    `[OK] Imported ${normalized.length} constituencies via PostgREST, linked ${wardLgaUpdates} LGA ward groups, and ensured ${elecRows.length} 2027 per-constituency elections.`
  );
}

async function applyViaPostgres(normalized) {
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
    const elecRows = buildElectionRows(liveConst);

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
      `[OK] Imported ${normalized.length} constituencies via PostgreSQL and ensured ${elecRows.length} 2027 per-constituency election rows.`
    );
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    await client.end();
  }
}

async function main() {
  const defaultFile = path.join(
    ROOT,
    "packages",
    "db",
    "seed",
    "nigeria-constituencies-2027.json"
  );
  const filePath = parseArg("--file", fs.existsSync(defaultFile) ? defaultFile : null);
  const isApply =
    process.argv.includes("--apply") && !process.argv.includes("--dry-run");
  const allowPartial = process.argv.includes("--allow-partial");

  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | CONSTITUENCY & 2027 ELECTION IMPORTER");
  console.log("==================================================================");

  if (!filePath) {
    console.log("Usage:");
    console.log(
      "  pnpm.cmd db:import-constituencies [--file <constituencies.json|csv>] [--dry-run | --apply]"
    );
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
      lga_codes: Array.isArray(r.lga_codes) ? r.lga_codes : [],
      ward_codes: Array.isArray(r.ward_codes) ? r.ward_codes : [],
    };
  });

  console.log("Parsed constituency counts:", counts);
  const invariantErrors = [];
  if (counts.SENATORIAL !== 109) {
    invariantErrors.push(`SENATORIAL: got ${counts.SENATORIAL}, expected 109`);
  }
  if (counts.HOUSE_OF_REPS !== 360) {
    invariantErrors.push(`HOUSE_OF_REPS: got ${counts.HOUSE_OF_REPS}, expected 360`);
  }
  if (counts.STATE_HOUSE_OF_ASSEMBLY < 991) {
    invariantErrors.push(
      `STATE_HOUSE_OF_ASSEMBLY: got ${counts.STATE_HOUSE_OF_ASSEMBLY}, expected >= 991`
    );
  }

  if (invariantErrors.length > 0 && !allowPartial) {
    throw new Error(
      `National constituency invariant check failed (${invariantErrors.join("; ")}). Pass --allow-partial only for staged imports.`
    );
  }

  if (!isApply) {
    console.log(
      "[DRY-RUN] Validation complete. Pass --apply with Supabase or DATABASE_URL configured to import."
    );
    return;
  }

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    await applyViaPostgrest(normalized);
  } else if (process.env.DATABASE_URL) {
    await applyViaPostgres(normalized);
  } else {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY or DATABASE_URL for --apply."
    );
  }
}

main().catch((err) => {
  console.error("Constituency import failed:", err.message);
  process.exit(1);
});
