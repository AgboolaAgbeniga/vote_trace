#!/usr/bin/env node
/**
 * VoteTrace Nigeria — Full Nationwide INEC Electoral Geography Importer
 *
 * Loads the complete post-expansion INEC register from `nigeria-inec-geo` (MIT):
 *   - 37 States + FCT
 *   - 774 Local Government Areas (LGAs)
 *   - 8,809 Wards (Registration Areas)
 *   - 176,846 Polling Units (canonical SS-LL-WW-PPP + legacy SS/LL/WW/PPP codes)
 *
 * Uses batched `jsonb_to_recordset` upserts (5,000 PUs per batch) with TCP keep-alive
 * and automatic per-batch retry so it completes reliably in ~15-30s even over an SSH tunnel.
 *
 * Usage:
 *   pnpm.cmd db:import-inec            (live import using DATABASE_URL)
 *   pnpm.cmd db:import-inec --dry-run  (validate counts locally without DB connection)
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SEED_PATH = path.join(ROOT, "packages", "db", "seed", "nigeria-electoral-seed.json");
const BATCH_SIZE = 5000;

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

function toTitleCase(input) {
  if (!input) return "";
  return input
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(Iii|Ii|Iv|Vi|Vii|Viii|Ix|Xi|Xii|Lga|Gra|Fct|M\.c\.|Phc|Pry|Sch)\b/g, (m) =>
      m.toUpperCase()
    );
}

function buildClientConfig(rawUrl) {
  const stripped = rawUrl.trim().replace(/^postgres(?:ql)?:\/\//i, "");
  const atIdx = stripped.lastIndexOf("@");
  if (atIdx === -1) {
    return {
      connectionString: rawUrl,
      keepAlive: true,
      keepAliveInitialDelayMillis: 5000,
    };
  }

  const authPart = stripped.slice(0, atIdx);
  const hostPart = stripped.slice(atIdx + 1);
  const colonIdx = authPart.indexOf(":");
  const user = colonIdx === -1 ? authPart : authPart.slice(0, colonIdx);
  let password = colonIdx === -1 ? "" : authPart.slice(colonIdx + 1);
  try {
    password = decodeURIComponent(password);
  } catch {
    // keep raw password
  }

  const slashIdx = hostPart.indexOf("/");
  const hostPort = slashIdx === -1 ? hostPart : hostPart.slice(0, slashIdx);
  const database =
    slashIdx === -1 ? "postgres" : hostPart.slice(slashIdx + 1).split("?")[0] || "postgres";

  const portColon = hostPort.lastIndexOf(":");
  const host = portColon === -1 ? hostPort : hostPort.slice(0, portColon);
  const port = portColon === -1 ? 5432 : Number(hostPort.slice(portColon + 1)) || 5432;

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

async function runWithRetry(Client, config, fn, label, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const client = new Client(config);
    client.on("error", (err) => {
      console.error(`  [WARN] PG socket error during ${label}: ${err.message}`);
    });
    try {
      await client.connect();
      const result = await fn(client);
      await client.end().catch(() => {});
      return result;
    } catch (err) {
      await client.end().catch(() => {});
      if (attempt === maxAttempts) throw err;
      console.warn(
        `  [RETRY ${attempt}/${maxAttempts - 1}] ${label} failed (${err.message}); retrying in 2s...`
      );
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function main() {
  const isDryRun = process.argv.includes("--dry-run") || !process.env.DATABASE_URL;

  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | FULL 176,846 INEC GEOGRAPHY BULK IMPORTER");
  console.log("==================================================================");

  const geo = require("nigeria-inec-geo");
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, "utf-8"));
  const stateIdByCode = new Map(seed.states.map((s) => [s.inecCode, s.id]));

  const rawStates = geo.states();
  const rawLgas = geo.lgas();
  const rawWards = geo.wards();
  const rawPus = geo.pollingUnits();

  // Compute exact LGA & Ward child counts for metadata columns
  const wardsPerLga = new Map();
  const pusPerLga = new Map();
  for (const w of rawWards) {
    const lgaCode = `${w.state_code}-${w.lga_code}`;
    wardsPerLga.set(lgaCode, (wardsPerLga.get(lgaCode) ?? 0) + 1);
  }
  for (const p of rawPus) {
    const lgaCode = `${p.state_code}-${p.lga_code}`;
    pusPerLga.set(lgaCode, (pusPerLga.get(lgaCode) ?? 0) + 1);
  }

  const lgaRows = rawLgas.map((l) => {
    const inecCode = `${l.state_code}-${l.code}`;
    const stateId = stateIdByCode.get(l.state_code);
    if (!stateId) throw new Error(`Unknown state code in LGA: ${l.state_code}`);
    return {
      state_id: stateId,
      inec_code: inecCode,
      name: toTitleCase(l.name),
      official_ward_count: wardsPerLga.get(inecCode) ?? 0,
      official_pu_count: pusPerLga.get(inecCode) ?? 0,
    };
  });

  const wardRows = rawWards.map((w) => ({
    lga_inec_code: `${w.state_code}-${w.lga_code}`,
    inec_code: `${w.state_code}-${w.lga_code}-${w.code}`,
    name: toTitleCase(w.name),
  }));

  console.log(
    `Verified nigeria-inec-geo dataset: ${rawStates.length} States, ${lgaRows.length} LGAs, ${wardRows.length} Wards, ${rawPus.length.toLocaleString()} Polling Units.`
  );

  if (
    rawStates.length !== 37 ||
    lgaRows.length !== 774 ||
    wardRows.length !== 8809 ||
    rawPus.length !== 176846
  ) {
    throw new Error("INEC national invariant check failed! Aborting import.");
  }
  console.log("  [OK] National invariants verified (37 / 774 / 8,809 / 176,846).");

  if (isDryRun) {
    console.log("------------------------------------------------------------------");
    console.log(" MODE: DRY-RUN VALIDATION (--dry-run or DATABASE_URL unset).");
    console.log(" Run 'pnpm.cmd db:import-inec' with DATABASE_URL set to load all");
    console.log(" 176,846 polling units into PostgreSQL.");
    console.log("==================================================================");
    return;
  }

  const pg = await import("pg");
  const Client = pg.default?.Client ?? pg.Client;
  const config = buildClientConfig(process.env.DATABASE_URL);
  const startedAt = Date.now();

  // 1. Upsert all 774 LGAs & read back (inec_code -> id) map
  const lgaIdByCode = await runWithRetry(
    Client,
    config,
    async (client) => {
      await client.query("BEGIN");
      try {
        // Advance SERIAL sequence past any explicitly-seeded sample IDs BEFORE inserting
        await client.query(
          `SELECT setval(pg_get_serial_sequence('public.local_governments', 'id'), COALESCE((SELECT MAX(id) FROM public.local_governments), 1), true)`
        );

        // Prevent (state_id, name) collision with any earlier sample placeholder LGA
        await client.query(
          `UPDATE public.local_governments lg
           SET name = lg.name || ' (' || lg.inec_code || ')'
           WHERE EXISTS (
             SELECT 1 FROM jsonb_to_recordset($1::jsonb) AS x(state_id smallint, inec_code text, name text)
             WHERE x.state_id = lg.state_id AND x.name = lg.name AND x.inec_code <> lg.inec_code
           )`,
          [JSON.stringify(lgaRows)]
        );

        await client.query(
          `INSERT INTO public.local_governments (state_id, inec_code, name, official_ward_count, official_pu_count)
           SELECT state_id, inec_code, name, official_ward_count, official_pu_count
           FROM jsonb_to_recordset($1::jsonb) AS x(
             state_id smallint, inec_code text, name text,
             official_ward_count smallint, official_pu_count integer
           )
           ON CONFLICT (inec_code) DO UPDATE SET
             name = EXCLUDED.name,
             official_ward_count = EXCLUDED.official_ward_count,
             official_pu_count = EXCLUDED.official_pu_count`,
          [JSON.stringify(lgaRows)]
        );
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
      }

      const res = await client.query("SELECT id, inec_code FROM public.local_governments");
      return new Map(res.rows.map((r) => [r.inec_code, r.id]));
    },
    "LGAs upsert (774 rows)"
  );
  console.log(`  [OK] Upserted 774 LGAs (total in DB: ${lgaIdByCode.size}).`);

  // 2. Upsert all 8,809 Wards in 2 chunks & read back (inec_code -> id) map
  const hydratedWards = wardRows.map((w) => {
    const lgaId = lgaIdByCode.get(w.lga_inec_code);
    if (!lgaId) throw new Error(`Missing LGA id for ward ${w.inec_code}`);
    return {
      local_government_id: lgaId,
      inec_code: w.inec_code,
      name: w.name,
    };
  });

  const wardIdByCode = await runWithRetry(
    Client,
    config,
    async (client) => {
      // Advance SERIAL sequence past any explicitly-seeded sample ward IDs BEFORE inserting
      await client.query(
        `SELECT setval(pg_get_serial_sequence('public.wards', 'id'), COALESCE((SELECT MAX(id) FROM public.wards), 1), true)`
      );
      const wardChunkSize = 4500;
      for (let i = 0; i < hydratedWards.length; i += wardChunkSize) {
        const chunk = hydratedWards.slice(i, i + wardChunkSize);
        await client.query(
          `INSERT INTO public.wards (local_government_id, inec_code, name)
           SELECT local_government_id, inec_code, name
           FROM jsonb_to_recordset($1::jsonb) AS x(
             local_government_id integer, inec_code text, name text
           )
           ON CONFLICT (inec_code) DO UPDATE SET
             name = EXCLUDED.name`,
          [JSON.stringify(chunk)]
        );
      }
      const res = await client.query("SELECT id, inec_code FROM public.wards");
      return new Map(res.rows.map((r) => [r.inec_code, r.id]));
    },
    "Wards upsert (8,809 rows)"
  );
  console.log(`  [OK] Upserted 8,809 Wards (total in DB: ${wardIdByCode.size}).`);

  // 3. Upsert all 176,846 Polling Units in chunks of 5,000 with per-chunk retry
  const totalBatches = Math.ceil(rawPus.length / BATCH_SIZE);
  for (let b = 0; b < totalBatches; b++) {
    const start = b * BATCH_SIZE;
    const end = Math.min(start + BATCH_SIZE, rawPus.length);
    const slice = rawPus.slice(start, end);

    const payload = slice.map((p) => {
      const stateId = stateIdByCode.get(p.state_code);
      const lgaId = lgaIdByCode.get(`${p.state_code}-${p.lga_code}`);
      const wardId = wardIdByCode.get(`${p.state_code}-${p.lga_code}-${p.ward_code}`);
      const puCode = p.full_code.replace(/\//g, "-");
      return {
        state_id: stateId,
        local_government_id: lgaId,
        ward_id: wardId,
        pu_code: puCode,
        legacy_pu_code: p.full_code,
        name: toTitleCase(p.name),
        address_description: toTitleCase(p.location || p.name),
      };
    });

    await runWithRetry(
      Client,
      config,
      async (client) => {
        await client.query(
          `INSERT INTO public.polling_units (
             state_id, local_government_id, ward_id, pu_code, legacy_pu_code,
             name, address_description, is_active
           )
           SELECT state_id, local_government_id, ward_id, pu_code, legacy_pu_code,
                  name, address_description, true
           FROM jsonb_to_recordset($1::jsonb) AS x(
             state_id smallint, local_government_id integer, ward_id integer,
             pu_code text, legacy_pu_code text, name text, address_description text
           )
           ON CONFLICT (pu_code) DO UPDATE SET
             legacy_pu_code = COALESCE(public.polling_units.legacy_pu_code, EXCLUDED.legacy_pu_code)`,
          [JSON.stringify(payload)]
        );
      },
      `Polling Units batch ${b + 1}/${totalBatches}`
    );

    if ((b + 1) % 5 === 0 || b === totalBatches - 1) {
      const pct = Math.round((end / rawPus.length) * 100);
      console.log(
        `  [PU] ${end.toLocaleString()} / ${rawPus.length.toLocaleString()} (${pct}%)`
      );
    }
  }

  // 4. Final live row-count verification
  const counts = await runWithRetry(
    Client,
    config,
    async (client) => {
      const res = await client.query(`
        SELECT 'states' AS tbl, count(*)::int AS c FROM public.states
        UNION ALL SELECT 'local_governments', count(*)::int FROM public.local_governments
        UNION ALL SELECT 'wards', count(*)::int FROM public.wards
        UNION ALL SELECT 'polling_units', count(*)::int FROM public.polling_units
      `);
      return res.rows;
    },
    "Row-count verification"
  );

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log("------------------------------------------------------------------");
  console.log(` LIVE POSTGRESQL ROW COUNTS (completed in ${elapsedSec}s):`);
  for (const r of counts) {
    console.log(`  - public.${r.tbl}: ${r.c.toLocaleString()}`);
  }
  console.log("==================================================================");
}

main().catch((err) => {
  console.error("Full INEC import failed:", err);
  process.exit(1);
});
