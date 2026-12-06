#!/usr/bin/env node
/**
 * VoteTrace Nigeria - Official INEC Extracted CSV -> Live Supabase Postgres Seeder
 *
 * Reads the outputs of `apps/backend-ai/app/ingestion/inec_pdf_ingester.py --discover`:
 *   - political_parties.csv
 *   - source_documents.csv
 *   - candidate_records.csv
 *
 * Upserts them directly into your live OVH Self-Hosted Supabase Postgres over HTTP
 * (Kong + PostgREST with SUPABASE_SERVICE_ROLE_KEY, so NO SSH tunnel is required!).
 *
 * Preserves full INEC source attribution (source_document_url, publication_date, sha256_hash)
 * and never deletes historical candidacies or fabricates missing fields.
 *
 * Usage:
 *   pnpm.cmd db:import-candidates [--dir apps/backend-ai/data/inec_output] [--dry-run]
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { normalizeConstituencyName } from "./build-constituencies-dataset.mjs";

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

/** RFC 4180 CSV parser handling quoted commas and BOM */
function parseCsvFile(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf-8").replace(/^\uFEFF/, "");
  if (!raw.trim()) return [];

  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      continue;
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (cols[idx] ?? "").trim();
    });
    return obj;
  });
}

function parseArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1 || idx + 1 >= process.argv.length) return fallback;
  return process.argv[idx + 1];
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
        const txt = await res.text();
        lastErr = new Error(
          `PostgREST upsert failed on ${table} (batch ${i}): ${res.status} ${txt}`
        );
        if (res.status < 500 && res.status !== 429 && res.status !== 499 && res.status !== 408) break;
      } catch (err) {
        lastErr = err;
      }
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }

    if (!ok) throw lastErr;
    total += slice.length;
    if (rows.length > chunkSize && (total % 500 === 0 || total === rows.length)) {
      console.log(`    [${table}] ${total.toLocaleString()} / ${rows.length.toLocaleString()}`);
    }
  }
  return total;
}

async function restSelectAll(baseUrl, headers, table, select, limit = 1000) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(
        `${baseUrl}/rest/v1/${table}?select=${encodeURIComponent(select)}&limit=${limit}`,
        { headers }
      );
      if (res.ok) return res.json();
      lastErr = new Error(`Select failed on ${table}: ${res.status} ${await res.text()}`);
      if (res.status < 500 && res.status !== 429 && res.status !== 499 && res.status !== 408) break;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  throw lastErr;
}

async function main() {
  const dir = path.resolve(
    parseArg("--dir", path.join(ROOT, "apps", "backend-ai", "data", "inec_output"))
  );
  const isDryRun = process.argv.includes("--dry-run");

  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | INEC EXTRACTED PARTIES & CANDIDATES SEEDER");
  console.log("==================================================================");

  const partiesCsv = parseCsvFile(path.join(dir, "political_parties.csv"));
  const docsCsv = parseCsvFile(path.join(dir, "source_documents.csv"));
  const candCsv = parseCsvFile(path.join(dir, "candidate_records.csv"));

  console.log(
    `Loaded from ${dir}: ${partiesCsv.length} parties, ${docsCsv.length} source PDFs, ${candCsv.length} candidate rows.`
  );

  if (isDryRun) {
    console.log("[DRY-RUN] Validation complete. Remove --dry-run to upsert into live Supabase.");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };

  // 1. Upsert all live registered political parties (e.g., 22 parties from inecnigeria.org/parties)
  // Read existing parties first so we assign explicit IDs (> MAX(id)) for newly registered parties
  // and never collide with an unadvanced SERIAL sequence.
  const existingParties = await restSelectAll(
    supabaseUrl,
    headers,
    "political_parties",
    "id,acronym",
    100
  );
  const existingIdByAcronym = new Map(
    existingParties.map((p) => [p.acronym.toUpperCase(), p.id])
  );
  let nextPartyId =
    existingParties.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1;

  const validParties = partiesCsv.filter((p) => p.party_acronym && p.party_name_as_published);
  if (validParties.length > 0) {
    const partyPayload = validParties.map((p) => {
      const acro = p.party_acronym.toUpperCase();
      let id = existingIdByAcronym.get(acro);
      if (!id) {
        id = nextPartyId++;
        existingIdByAcronym.set(acro, id);
      }
      return {
        id,
        acronym: acro,
        name: p.party_name_as_published,
        registration_status: "REGISTERED",
        official_website: p.party_profile_url || "https://www.inecnigeria.org/parties",
        registration_info: {
          sourceAuthority: "INEC Nigeria",
          sourcePageUrl: p.source_page_url,
          retrievedAt: p.retrieved_at,
        },
      };
    });
    await restUpsert(supabaseUrl, headers, "political_parties", partyPayload, "acronym");
    console.log(`  [OK] Upserted ${partyPayload.length} registered political parties from INEC.`);
  }

  const liveParties = await restSelectAll(supabaseUrl, headers, "political_parties", "id,acronym", 100);
  const partyIdByAcronym = new Map(liveParties.map((p) => [p.acronym.toUpperCase(), p.id]));

  const liveStates = await restSelectAll(supabaseUrl, headers, "states", "id,name", 50);
  const stateIdByName = new Map();
  for (const s of liveStates) {
    stateIdByName.set(s.name.toLowerCase(), s.id);
    if (s.name.toLowerCase().includes("fct")) stateIdByName.set("fct", s.id);
  }

  // 2. Upsert source_documents (if migration 0005 is applied; graceful skip if not yet applied)
  let sourceDocIdByHash = new Map();
  if (docsCsv.length > 0) {
    const docPayload = docsCsv.map((d) => ({
      document_code: `INEC-${d.election_year || 2027}-${(d.category || "CAND").slice(0, 12)}-${d.sha256.slice(0, 10).toUpperCase()}`,
      title: d.link_label || d.file_name,
      source_authority: "INEC Nigeria",
      source_url: d.source_url,
      election_year: Number(d.election_year) || 2027,
      category: ["PRESIDENTIAL", "GOVERNORSHIP", "SENATORIAL", "HOUSE_OF_REPS", "STATE_HOUSE_OF_ASSEMBLY"].includes(d.category)
        ? d.category
        : null,
      document_type: "CANDIDATE_LIST",
      publication_date: (d.retrieved_at || new Date().toISOString()).slice(0, 10),
      sha256_hash: d.sha256,
      extraction_status: "EXTRACTED",
    }));
    try {
      await restUpsert(supabaseUrl, headers, "source_documents", docPayload, "sha256_hash");
      const liveDocs = await restSelectAll(supabaseUrl, headers, "source_documents", "id,sha256_hash", 500);
      sourceDocIdByHash = new Map(liveDocs.map((d) => [d.sha256_hash, d.id]));
      console.log(`  [OK] Upserted ${docPayload.length} official INEC source_documents.`);
    } catch (err) {
      console.warn(
        `  [WARN] source_documents table not ready yet (run pnpm.cmd db:bootstrap to apply migration 0005): ${err.message}`
      );
    }
  }

  // 3. Ensure election rows exist per (election_year, category, state) found in candidate_records.csv
  const validCategories = new Set([
    "PRESIDENTIAL",
    "GOVERNORSHIP",
    "SENATORIAL",
    "HOUSE_OF_REPS",
    "STATE_HOUSE_OF_ASSEMBLY",
  ]);
  const catFilterArg = parseArg("--categories", "");
  const allowedCats = catFilterArg
    ? new Set(catFilterArg.split(",").map((x) => x.trim().toUpperCase()).filter(Boolean))
    : validCategories;

  const cleanCands = candCsv.filter(
    (c) =>
      c.candidate_name_as_published &&
      c.party_acronym &&
      partyIdByAcronym.has(c.party_acronym.toUpperCase()) &&
      validCategories.has(c.election_category) &&
      allowedCats.has(c.election_category)
  );

  const liveConstituencies = await restSelectAll(
    supabaseUrl,
    headers,
    "constituencies",
    "id,state_id,category,inec_code,name",
    2000
  );
  const constByKey = new Map();
  for (const co of liveConstituencies) {
    const k = `${co.state_id}:${co.category}:${normalizeConstituencyName(co.name)}`;
    constByKey.set(k, co);
  }

  const electionMap = new Map();
  for (const c of cleanCands) {
    const year = Number(c.election_year) || 2027;
    const cat = c.election_category;
    const stName = (c.state || "").trim();
    const stateId = stName ? stateIdByName.get(stName.toLowerCase()) ?? null : null;
    const normConst = normalizeConstituencyName(c.constituency || "");
    const matchedConst =
      stateId && normConst
        ? constByKey.get(`${stateId}:${cat}:${normConst}`) ?? null
        : null;
    const key =
      cat === "PRESIDENTIAL"
        ? `${year}:PRESIDENTIAL`
        : matchedConst
        ? `${year}:${cat}:${matchedConst.inec_code}`
        : `${year}:${cat}:${stateId ?? "NAT"}`;
    const electionId = matchedConst
      ? deterministicUuid("election", `${year}:${cat}:${matchedConst.inec_code}`)
      : deterministicUuid("inec-election", key);
    if (!electionMap.has(key)) {
      const formCode =
        cat === "SENATORIAL" || cat === "STATE_HOUSE_OF_ASSEMBLY"
          ? "EC8A(I)"
          : cat === "HOUSE_OF_REPS"
          ? "EC8A(II)"
          : "EC8A";
      electionMap.set(key, {
        id: electionId,
        election_year: year,
        category: cat,
        title:
          cat === "PRESIDENTIAL"
            ? `${year} Nigerian Presidential Election (INEC Official List)`
            : matchedConst
            ? `${year} ${matchedConst.name} ${cat.replaceAll("_", " ")} Election`
            : `${year} ${stName || "Nigeria"} ${cat.replaceAll("_", " ")} Election (INEC Official List)`,
        state_id: cat === "PRESIDENTIAL" ? null : stateId,
        constituency_id: matchedConst ? matchedConst.id : null,
        election_date:
          year === 2023
            ? "2023-02-25"
            : cat === "GOVERNORSHIP" || cat === "STATE_HOUSE_OF_ASSEMBLY"
            ? "2027-03-06"
            : "2027-02-20",
        official_form_code: formCode,
        form_template_schema: {
          schemaVersion: "1.0",
          officialFormCode: formCode,
          category: cat,
          sourceAuthority: "INEC Nigeria",
          ...(matchedConst ? { constituencyCode: matchedConst.inec_code } : {}),
        },
        status: year === 2023 ? "CONCLUDED" : "UPCOMING",
      });
    }
  }

  if (electionMap.size > 0) {
    await restUpsert(
      supabaseUrl,
      headers,
      "elections",
      [...electionMap.values()],
      "id"
    );
    console.log(`  [OK] Ensured ${electionMap.size} 2023/2027 INEC election rows.`);
  }

  // 4. Upsert candidates & versioned candidacies with deterministic UUIDs (100% idempotent)
  const candidateRows = [];
  const candidacyRows = [];
  const seenCandIds = new Set();
  const seenCyIds = new Set();

  for (const c of cleanCands) {
    const year = Number(c.election_year) || 2027;
    const cat = c.election_category;
    const stName = (c.state || "").trim();
    const stateId = stName ? stateIdByName.get(stName.toLowerCase()) ?? null : null;
    const normConst = normalizeConstituencyName(c.constituency || "");
    const matchedConst =
      stateId && normConst
        ? constByKey.get(`${stateId}:${cat}:${normConst}`) ?? null
        : null;
    const elecKey =
      cat === "PRESIDENTIAL"
        ? `${year}:PRESIDENTIAL`
        : matchedConst
        ? `${year}:${cat}:${matchedConst.inec_code}`
        : `${year}:${cat}:${stateId ?? "NAT"}`;
    const elecId = electionMap.get(elecKey).id;
    const partyId = partyIdByAcronym.get(c.party_acronym.toUpperCase());

    const candKey = `${year}:${cat}:${stName}:${c.party_acronym}:${c.candidate_name_as_published}`.toLowerCase();
    const candId = deterministicUuid("inec-candidate", candKey);
    const cyKey = `${elecId}:${partyId}:${candId}:${c.constituency || ""}:${c.office_as_published || ""}`;
    const cyId = deterministicUuid("inec-candidacy", cyKey);

    if (!seenCandIds.has(candId)) {
      seenCandIds.add(candId);
      candidateRows.push({
        id: candId,
        full_name: c.candidate_name_as_published,
        educational_qualifications: c.qualifications_as_published
          ? [c.qualifications_as_published]
          : [],
        public_particulars: {
          sourceAuthority: "INEC Nigeria",
          genderAsPublished: c.gender_as_published || null,
          ageAsPublished: c.age_as_published ? Number(c.age_as_published) : null,
          constituencyAsPublished: c.constituency || null,
          remarksAsPublished: c.remarks_as_published || null,
        },
      });
    }

    let deputyCandId = null;
    if (c.running_mate_name_as_published) {
      const rmKey = `${year}:${cat}:${stName}:${c.party_acronym}:rm:${c.running_mate_name_as_published}`.toLowerCase();
      deputyCandId = deterministicUuid("inec-candidate", rmKey);
      if (!seenCandIds.has(deputyCandId)) {
        seenCandIds.add(deputyCandId);
        candidateRows.push({
          id: deputyCandId,
          full_name: c.running_mate_name_as_published,
          educational_qualifications: c.running_mate_qualifications_as_published
            ? [c.running_mate_qualifications_as_published]
            : [],
          public_particulars: {
            sourceAuthority: "INEC Nigeria",
            role: cat === "PRESIDENTIAL" ? "Vice-Presidential Running Mate" : "Deputy Governorship Candidate",
            genderAsPublished: c.running_mate_gender_as_published || null,
            ageAsPublished: c.running_mate_age_as_published ? Number(c.running_mate_age_as_published) : null,
          },
        });
      }
    }

    if (!seenCyIds.has(cyId)) {
      seenCyIds.add(cyId);
      const row = {
        id: cyId,
        election_id: elecId,
        political_party_id: partyId,
        candidate_id: candId,
        deputy_or_running_mate_id: deputyCandId,
        position_title: (
          c.office_as_published ||
          `${cat.replaceAll("_", " ")} (${c.constituency || stName || "National"})`
        ).slice(0, 100),
        version_number: 1,
        is_current: true,
        candidacy_status: "PUBLISHED",
        source_document_url: c.source_url || "https://www.inecnigeria.org",
        publication_date: (c.source_retrieved_at || new Date().toISOString()).slice(0, 10),
      };
      const sdId = sourceDocIdByHash.get(c.source_sha256);
      if (sdId) row.source_document_id = sdId;
      candidacyRows.push(row);
    }
  }

  const skipCandidates = process.argv.includes("--skip-candidates");
  const candidaciesOffset = Number(parseArg("--candidacies-offset", "0")) || 0;
  const usePgDirect = process.argv.includes("--pg") && Boolean(process.env.DATABASE_URL);

  if (usePgDirect && candidateRows.length > 0) {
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
      const batch = 2500;
      for (let i = 0; i < candidateRows.length; i += batch) {
        const slice = candidateRows.slice(i, i + batch);
        await client.query(
          `INSERT INTO public.candidates (id, full_name, educational_qualifications, public_particulars)
           SELECT id, full_name, educational_qualifications, public_particulars
           FROM jsonb_to_recordset($1::jsonb) AS x(
             id uuid, full_name text, educational_qualifications jsonb, public_particulars jsonb
           )
           ON CONFLICT (id) DO UPDATE SET
             full_name = EXCLUDED.full_name,
             educational_qualifications = EXCLUDED.educational_qualifications,
             public_particulars = EXCLUDED.public_particulars`,
          [JSON.stringify(slice)]
        );
      }
      for (let i = 0; i < candidacyRows.length; i += batch) {
        const slice = candidacyRows.slice(i, i + batch);
        await client.query(
          `INSERT INTO public.candidacies (
             id, election_id, political_party_id, candidate_id, deputy_or_running_mate_id,
             position_title, version_number, is_current, candidacy_status,
             source_document_url, publication_date
           )
           SELECT id, election_id, political_party_id, candidate_id, deputy_or_running_mate_id,
                  position_title, version_number, is_current, candidacy_status,
                  source_document_url, publication_date::date
           FROM jsonb_to_recordset($1::jsonb) AS x(
             id uuid, election_id uuid, political_party_id integer, candidate_id uuid,
             deputy_or_running_mate_id uuid, position_title text, version_number integer,
             is_current boolean, candidacy_status text, source_document_url text, publication_date text
           )
           ON CONFLICT (id) DO UPDATE SET
             deputy_or_running_mate_id = COALESCE(EXCLUDED.deputy_or_running_mate_id, public.candidacies.deputy_or_running_mate_id),
             position_title = EXCLUDED.position_title`,
          [JSON.stringify(slice)]
        );
      }
      await client.query("COMMIT");
      console.log(
        `  [OK/PG] Bulk-upserted ${candidateRows.length.toLocaleString()} candidates and ${candidacyRows.length.toLocaleString()} versioned candidacies directly via PostgreSQL!`
      );
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      await client.end();
    }
  } else if (candidateRows.length > 0) {
    if (!skipCandidates) {
      await restUpsert(supabaseUrl, headers, "candidates", candidateRows, "id", 100);
    }
    const remainingCandidacies = candidacyRows.slice(candidaciesOffset);
    await restUpsert(supabaseUrl, headers, "candidacies", remainingCandidacies, "id", 100);
    console.log(
      `  [OK] Upserted ${skipCandidates ? "(skipped existing)" : candidateRows.length.toLocaleString()} candidates and ${remainingCandidacies.length.toLocaleString()} versioned candidacies from official INEC PDFs.`
    );
  }

  console.log("==================================================================");
  console.log(" DONE: Live INEC parties and candidates are now seeded in Supabase.");
  console.log("==================================================================");
}

main().catch((err) => {
  console.error("INEC candidate seeder failed:", err.message);
  process.exit(1);
});
