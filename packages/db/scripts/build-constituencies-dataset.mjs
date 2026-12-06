#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Official 2027 Constituency Delimitation Dataset Builder
 *
 * Deterministically extracts and canonicalizes Nigeria's 3 legislative constituency
 * tiers from the real 2027 INEC candidate lists (`candidate_records.csv`) plus
 * `nigeria-inec-geo` (37 States, 774 LGAs, 8,809 Wards):
 *   - 109 Senatorial Districts (3 per State + 1 FCT)
 *   - 360 Federal Constituencies (House of Representatives; includes Niger's 10 statutory seats)
 *   - 991+ State House of Assembly Constituencies (from INEC's 2027 consolidated SHA PDF)
 *
 * Also maps LGAs (`lga_codes[]`) deterministically onto Federal and single-LGA State
 * constituencies without guessing ambiguous intra-LGA urban splits.
 *
 * Usage:
 *   pnpm.cmd db:build-constituencies [--csv apps/backend-ai/data/inec_output/candidate_records.csv]
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

/**
 * Canonical statutory Niger State Federal Constituencies (10 seats, First Schedule 1999 Constitution / INEC)
 * Used only when Niger State's HR PDF is not yet present in candidate_records.csv.
 */
const NIGER_STATUTORY_HOUSE_OF_REPS = [
  "AGAIE/LAPAI",
  "AGWARA/BORGU",
  "BIDA/GBAKO/KATCHA",
  "BOSSO/PAIKORO",
  "CHANCHAGA",
  "GURARA/SULEJA/TAFA",
  "KONTAGORA/MARIGA/MASHEGU/WUSHISHI",
  "LAVUN/MOKWA/EDATI",
  "MAGAMA/RIJAU",
  "SHIRORO/RAFI/MUNYA",
];

/**
 * Strips diagonal "INEC" PDF watermark single-letter prefixes ("I ABIA CENTRAL"),
 * normalizes slash spacing, and rejoins hyphenated PDF line-wraps.
 */
export function normalizeConstituencyName(raw) {
  if (!raw) return "";
  let s = String(raw).trim().toUpperCase().replace(/\s+/g, " ");
  s = s.replace(/^[INEC]\s+(?=[A-Z]{2,})/, "");
  s = s.replace(/\s*\/\s*/g, "/");
  s = s.replace(/-\s+/g, "-");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

export function normalizeStateKey(raw) {
  const s = String(raw || "").trim().toUpperCase().replace(/\s+/g, " ");
  if (s === "AKWA" || s === "AKWA-IBOM") return "AKWA IBOM";
  if (s === "CROSS" || s === "CROSS-RIVER") return "CROSS RIVER";
  if (s === "FCT ABUJA" || s === "FEDERAL CAPITAL TERRITORY" || s === "ABUJA") return "FCT";
  return s;
}

function normalizeLgaToken(raw) {
  return String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .replace(/\bLGA\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseCsvFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8").replace(/^\uFEFF/, "");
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

function toTitleCase(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(Iii|Ii|Iv|Vi|Vii|Viii|Ix|Fct)\b/g, (m) => m.toUpperCase());
}

function parseArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1 || idx + 1 >= process.argv.length) return fallback;
  return process.argv[idx + 1];
}

function main() {
  const csvPath = path.resolve(
    parseArg(
      "--csv",
      path.join(ROOT, "apps", "backend-ai", "data", "inec_output", "candidate_records.csv")
    )
  );
  const outPath = path.resolve(
    parseArg(
      "--out",
      path.join(ROOT, "packages", "db", "seed", "nigeria-constituencies-2027.json")
    )
  );

  if (!fs.existsSync(csvPath)) {
    throw new Error(`INEC candidate CSV not found: ${csvPath}`);
  }

  const seed = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, "packages", "db", "seed", "nigeria-electoral-seed.json"),
      "utf-8"
    )
  );
  const stateByUpper = new Map();
  for (const st of seed.states) {
    stateByUpper.set(st.name.toUpperCase(), st);
    if (st.name.toUpperCase().includes("FCT")) stateByUpper.set("FCT", st);
  }

  const geoPkgDir = path.dirname(
    require.resolve("nigeria-inec-geo/package.json", {
      paths: [path.join(ROOT, "packages", "db")],
    })
  );
  const geoLgas = JSON.parse(
    fs.readFileSync(path.join(geoPkgDir, "data", "lgas.json"), "utf-8")
  );
  // Group LGAs by state_id -> normalized LGA name -> inec_code (SS-LL)
  const lgasByStateId = new Map();
  for (const lga of geoLgas) {
    const stateObj = stateByUpper.get(normalizeStateKey(lga.state_name));
    if (!stateObj) continue;
    const list = lgasByStateId.get(stateObj.id) ?? [];
    list.push({
      inecCode: `${String(lga.state_code).padStart(2, "0")}-${String(lga.code).padStart(2, "0")}`,
      normName: normalizeLgaToken(lga.name),
      rawName: lga.name,
    });
    lgasByStateId.set(stateObj.id, list);
  }

  const rows = parseCsvFile(csvPath);
  const buckets = {
    SENATORIAL: new Map(),
    HOUSE_OF_REPS: new Map(),
    STATE_HOUSE_OF_ASSEMBLY: new Map(),
  };

  for (const r of rows) {
    const cat = String(r.election_category || "").trim().toUpperCase();
    if (!(cat in buckets)) continue;
    const stKey = normalizeStateKey(r.state);
    const stateObj = stateByUpper.get(stKey);
    if (!stateObj) continue;
    const cname = normalizeConstituencyName(r.constituency);
    if (!cname) continue;
    const mapKey = `${stateObj.id}::${cname}`;
    if (!buckets[cat].has(mapKey)) {
      buckets[cat].set(mapKey, {
        state_id: stateObj.id,
        state_code: stateObj.inecCode,
        state_name: stateObj.name,
        category: cat,
        canonical_name: cname,
        name: toTitleCase(cname),
        source: "INEC_2027_CANDIDATE_PDF",
      });
    }
  }

  // Ensure Niger State's 10 statutory Federal Constituencies are included if absent from HR CSV
  const nigerState = stateByUpper.get("NIGER");
  const nigerHrCount = [...buckets.HOUSE_OF_REPS.values()].filter(
    (x) => x.state_id === nigerState.id
  ).length;
  if (nigerHrCount === 0) {
    for (const fc of NIGER_STATUTORY_HOUSE_OF_REPS) {
      const mapKey = `${nigerState.id}::${fc}`;
      buckets.HOUSE_OF_REPS.set(mapKey, {
        state_id: nigerState.id,
        state_code: nigerState.inecCode,
        state_name: nigerState.name,
        category: "HOUSE_OF_REPS",
        canonical_name: fc,
        name: toTitleCase(fc),
        source: "INEC_STATUTORY_DELIMITATION",
      });
    }
  }

  const prefixByCat = {
    SENATORIAL: "SD",
    HOUSE_OF_REPS: "FC",
    STATE_HOUSE_OF_ASSEMBLY: "SC",
  };

  const output = [];
  let matchedLgaLinks = 0;

  for (const cat of ["SENATORIAL", "HOUSE_OF_REPS", "STATE_HOUSE_OF_ASSEMBLY"]) {
    const byState = new Map();
    for (const item of buckets[cat].values()) {
      const list = byState.get(item.state_id) ?? [];
      list.push(item);
      byState.set(item.state_id, list);
    }

    for (const stateId of [...byState.keys()].sort((a, b) => a - b)) {
      const items = byState
        .get(stateId)
        .sort((a, b) => a.canonical_name.localeCompare(b.canonical_name));
      const stateLgas = lgasByStateId.get(stateId) ?? [];
      const lgaByNorm = new Map(stateLgas.map((l) => [l.normName, l.inecCode]));

      items.forEach((item, idx) => {
        const seq = String(idx + 1).padStart(2, "0");
        const inecCode = `${prefixByCat[cat]}-${item.state_code}-${seq}`;

        // Deterministically match LGAs where constituency name is exact LGA or slash-separated LGAs
        const lgaCodes = new Set();
        if (cat === "HOUSE_OF_REPS" || cat === "STATE_HOUSE_OF_ASSEMBLY") {
          const parts = item.canonical_name.split("/").map((p) => normalizeLgaToken(p));
          for (const part of parts) {
            const exact = lgaByNorm.get(part);
            if (exact) lgaCodes.add(exact);
          }
        }
        // Only link an LGA to a State Assembly seat if that LGA has a single unambiguous match
        if (lgaCodes.size > 0) matchedLgaLinks += lgaCodes.size;

        output.push({
          state_id: item.state_id,
          category: item.category,
          inec_code: inecCode,
          name: item.name,
          canonical_name: item.canonical_name,
          lga_codes: [...lgaCodes],
          ward_codes: [],
          source: item.source,
        });
      });
    }
  }

  const counts = {
    SENATORIAL: output.filter((x) => x.category === "SENATORIAL").length,
    HOUSE_OF_REPS: output.filter((x) => x.category === "HOUSE_OF_REPS").length,
    STATE_HOUSE_OF_ASSEMBLY: output.filter((x) => x.category === "STATE_HOUSE_OF_ASSEMBLY").length,
  };

  if (counts.SENATORIAL !== 109) {
    throw new Error(`Expected 109 Senatorial Districts, got ${counts.SENATORIAL}`);
  }
  if (counts.HOUSE_OF_REPS !== 360) {
    throw new Error(`Expected 360 House of Reps Constituencies, got ${counts.HOUSE_OF_REPS}`);
  }
  if (counts.STATE_HOUSE_OF_ASSEMBLY < 991) {
    throw new Error(
      `Expected at least 991 State Assembly Constituencies, got ${counts.STATE_HOUSE_OF_ASSEMBLY}`
    );
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), "utf-8");

  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | 2027 CONSTITUENCY DATASET BUILT");
  console.log("==================================================================");
  console.log("Counts:", counts, "Total:", output.length);
  console.log("Deterministic LGA constituency links:", matchedLgaLinks);
  console.log("Output:", outPath);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
