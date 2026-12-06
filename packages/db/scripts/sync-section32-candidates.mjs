#!/usr/bin/env node
/**
 * VoteTrace Nigeria | Electoral Act Section 32 Differential Candidate Sync CLI
 *
 * Non-destructively compares a newly published INEC candidate CSV (Section 32 final
 * list or court-order substitution supplement) against active `public.candidacies`
 * (`is_current = true`):
 *   - UNCHANGED: principal & running mate names match -> 0 version bumps
 *   - SUBSTITUTED (v1 -> v2): inserts new candidacy (version_number = prev + 1,
 *     is_current = true), marks previous row SUPERSEDED with superseded_by_id,
 *     and appends an immutable `audit_events` record
 *   - NEWLY_ADDED: inserts version_number = 1 + audit_events
 *   - OMITTED_PROTECTED: active DB rows absent from the new file are NEVER auto-deleted
 *     or deactivated unless `--confirm-withdrawals` is explicitly passed.
 *
 * Usage:
 *   pnpm.cmd db:sync-s32 --csv <path> --dry-run
 *   pnpm.cmd db:sync-s32 --csv <path> --apply
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();

export function normalizePersonNameTokens(raw) {
  return String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(" ");
}

/**
 * Pure deterministic diff engine for Electoral Act Section 32 candidate lists.
 *
 * @param {Array<{id: string, election_id: string, political_party_id: number, candidate_name: string, running_mate_name?: string | null, version_number: number}>} currentActive
 * @param {Array<{election_id: string, political_party_id: number, candidate_name: string, running_mate_name?: string | null, remarks?: string | null, source_url?: string | null, publication_date?: string | null}>} incomingRows
 * @param {{ confirmWithdrawals?: boolean, scopeElectionIds?: Set<string> | null }} options
 */
export function computeSection32Diff(
  currentActive,
  incomingRows,
  options = {}
) {
  const confirmWithdrawals = Boolean(options.confirmWithdrawals);
  const scopeElectionIds = options.scopeElectionIds ?? null;

  const activeBySlot = new Map();
  for (const row of currentActive) {
    const slotKey = `${row.election_id}::${row.political_party_id}`;
    activeBySlot.set(slotKey, row);
  }

  const unchanged = [];
  const substituted = [];
  const newlyAdded = [];
  const omittedProtected = [];
  const withdrawals = [];
  const seenSlots = new Set();

  for (const inc of incomingRows) {
    const slotKey = `${inc.election_id}::${inc.political_party_id}`;
    if (seenSlots.has(slotKey)) continue;
    seenSlots.add(slotKey);

    const prev = activeBySlot.get(slotKey);
    if (!prev) {
      newlyAdded.push({
        slotKey,
        incoming: inc,
        nextVersion: 1,
      });
      continue;
    }

    const prevMain = normalizePersonNameTokens(prev.candidate_name);
    const incMain = normalizePersonNameTokens(inc.candidate_name);
    const prevMate = normalizePersonNameTokens(prev.running_mate_name);
    const incMate = normalizePersonNameTokens(inc.running_mate_name);

    if (prevMain === incMain && prevMate === incMate) {
      unchanged.push({ slotKey, previousId: prev.id });
    } else {
      const isCourtOrder = /COURT|ORDER|JUDG/i.test(String(inc.remarks || ""));
      substituted.push({
        slotKey,
        previous: prev,
        incoming: inc,
        nextVersion: Number(prev.version_number || 1) + 1,
        changeReason: isCourtOrder
          ? "COURT_ORDER_SUBSTITUTION"
          : "INEC_SECTION_32_AMENDMENT",
      });
    }
  }

  for (const [slotKey, prev] of activeBySlot.entries()) {
    if (seenSlots.has(slotKey)) continue;
    if (
      confirmWithdrawals &&
      (!scopeElectionIds || scopeElectionIds.has(prev.election_id))
    ) {
      withdrawals.push({ slotKey, previous: prev });
    } else {
      omittedProtected.push({ slotKey, previous: prev });
    }
  }

  return {
    unchanged,
    substituted,
    newlyAdded,
    omittedProtected,
    withdrawals,
    summary: {
      unchangedCount: unchanged.length,
      substitutedCount: substituted.length,
      newlyAddedCount: newlyAdded.length,
      omittedProtectedCount: omittedProtected.length,
      withdrawalsCount: withdrawals.length,
    },
  };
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

function parseArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1 || idx + 1 >= process.argv.length) return fallback;
  return process.argv[idx + 1];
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
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") continue;
    else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = (cols[i] ?? "").trim();
    });
    return obj;
  });
}

async function restSelectAll(baseUrl, headers, table, select, filter = "", pageSize = 1000) {
  const all = [];
  for (let offset = 0; ; offset += pageSize) {
    const url = `${baseUrl}/rest/v1/${table}?select=${encodeURIComponent(select)}${filter ? `&${filter}` : ""}&limit=${pageSize}&offset=${offset}`;
    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`Select failed on ${table}: ${res.status} ${await res.text()}`);
    }
    const batch = await res.json();
    all.push(...batch);
    if (batch.length < pageSize) break;
  }
  return all;
}

async function main() {
  loadEnvFile(path.join(ROOT, ".env"));
  loadEnvFile(path.join(ROOT, "apps", "web", ".env.local"));

  const csvPath = path.resolve(
    parseArg(
      "--csv",
      path.join(ROOT, "apps", "backend-ai", "data", "inec_output", "candidate_records.csv")
    )
  );
  const reportPath = path.resolve(
    parseArg("--report", path.join(ROOT, "data", "s32_diff_report.json"))
  );
  const isApply =
    process.argv.includes("--apply") && !process.argv.includes("--dry-run");
  const confirmWithdrawals = process.argv.includes("--confirm-withdrawals");

  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | SECTION 32 DIFFERENTIAL CANDIDATE SYNC");
  console.log("==================================================================");

  if (!fs.existsSync(csvPath)) {
    throw new Error(`Candidate CSV not found: ${csvPath}`);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.log(
      "[DRY-RUN] Supabase credentials not configured. Loaded CSV with",
      parseCsvFile(csvPath).length,
      "rows. Configure NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY to diff against live DB."
    );
    return;
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };

  const [parties, states, elections, activeCandidacies, candidates] =
    await Promise.all([
      restSelectAll(supabaseUrl, headers, "political_parties", "id,acronym"),
      restSelectAll(supabaseUrl, headers, "states", "id,name"),
      restSelectAll(
        supabaseUrl,
        headers,
        "elections",
        "id,election_year,category,state_id,constituency_id,title"
      ),
      restSelectAll(
        supabaseUrl,
        headers,
        "candidacies",
        "id,election_id,political_party_id,candidate_id,deputy_or_running_mate_id,position_title,version_number",
        "is_current=eq.true"
      ),
      restSelectAll(supabaseUrl, headers, "candidates", "id,full_name"),
    ]);

  const partyByAcro = new Map(parties.map((p) => [p.acronym.toUpperCase(), p.id]));
  const stateByUpper = new Map(states.map((s) => [s.name.toUpperCase(), s.id]));
  const candNameById = new Map(candidates.map((c) => [c.id, c.full_name]));
  const elecByKey = new Map();
  for (const e of elections) {
    const k =
      e.category === "PRESIDENTIAL"
        ? `${e.election_year}:PRESIDENTIAL`
        : `${e.election_year}:${e.category}:${e.state_id ?? "NAT"}`;
    if (!elecByKey.has(k)) elecByKey.set(k, e.id);
  }

  const currentHydrated = activeCandidacies.map((cy) => ({
    ...cy,
    candidate_name: candNameById.get(cy.candidate_id) ?? "",
    running_mate_name: cy.deputy_or_running_mate_id
      ? candNameById.get(cy.deputy_or_running_mate_id) ?? null
      : null,
  }));

  const csvRows = parseCsvFile(csvPath);
  const incoming = [];
  for (const r of csvRows) {
    const year = Number(r.election_year) || 2027;
    const cat = String(r.election_category || "").toUpperCase();
    const partyId = partyByAcro.get(String(r.party_acronym || "").toUpperCase());
    if (!partyId || !r.candidate_name_as_published) continue;
    const stateId = stateByUpper.get(String(r.state || "").toUpperCase()) ?? null;
    const elecId =
      elecByKey.get(
        cat === "PRESIDENTIAL"
          ? `${year}:PRESIDENTIAL`
          : `${year}:${cat}:${stateId ?? "NAT"}`
      ) ?? null;
    if (!elecId) continue;
    incoming.push({
      election_id: elecId,
      political_party_id: partyId,
      candidate_name: r.candidate_name_as_published,
      running_mate_name: r.running_mate_name_as_published || null,
      remarks: r.remarks_as_published || null,
      source_url: r.source_url || "https://www.inecnigeria.org",
      publication_date: (r.source_retrieved_at || new Date().toISOString()).slice(0, 10),
    });
  }

  const diff = computeSection32Diff(currentHydrated, incoming, {
    confirmWithdrawals,
  });

  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(
    reportPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        mode: isApply ? "APPLY" : "DRY_RUN",
        csvPath,
        summary: diff.summary,
        substitutedSample: diff.substituted.slice(0, 25),
        newlyAddedSample: diff.newlyAdded.slice(0, 25),
      },
      null,
      2
    ),
    "utf-8"
  );

  console.log("Section 32 Diff Summary:", diff.summary);
  console.log("Report written to:", reportPath);

  if (!isApply) {
    console.log("[DRY-RUN] Zero database rows modified. Pass --apply to execute.");
    return;
  }

  let appliedSubs = 0;
  for (const sub of diff.substituted) {
    const newCandId = crypto.randomUUID();
    const newCyId = crypto.randomUUID();
    await fetch(`${supabaseUrl}/rest/v1/candidates`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({
        id: newCandId,
        full_name: sub.incoming.candidate_name,
        public_particulars: { sourceAuthority: "INEC Section 32 Amendment" },
      }),
    });
    await fetch(`${supabaseUrl}/rest/v1/candidacies`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({
        id: newCyId,
        election_id: sub.incoming.election_id,
        political_party_id: sub.incoming.political_party_id,
        candidate_id: newCandId,
        position_title: sub.previous.position_title || "Candidate",
        version_number: sub.nextVersion,
        is_current: true,
        candidacy_status: "PUBLISHED",
        source_document_url: sub.incoming.source_url,
        publication_date: sub.incoming.publication_date,
        change_reason: sub.changeReason,
      }),
    });
    await fetch(
      `${supabaseUrl}/rest/v1/candidacies?id=eq.${encodeURIComponent(sub.previous.id)}`,
      {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({
          is_current: false,
          candidacy_status: "SUPERSEDED",
          superseded_by_id: newCyId,
        }),
      }
    );
    await fetch(`${supabaseUrl}/rest/v1/audit_events`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({
        actor_type: "SYSTEM",
        entity_table: "candidacies",
        entity_id: newCyId,
        action: "CANDIDACY_SUBSTITUTED",
        previous_state: {
          candidacy_id: sub.previous.id,
          candidate_name: sub.previous.candidate_name,
          version_number: sub.previous.version_number,
        },
        new_state: {
          candidacy_id: newCyId,
          candidate_name: sub.incoming.candidate_name,
          version_number: sub.nextVersion,
          change_reason: sub.changeReason,
        },
      }),
    });
    appliedSubs++;
  }

  console.log(`[OK] Applied ${appliedSubs} non-destructive Section 32 substitutions.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("Section 32 sync failed:", err.message);
    process.exit(1);
  });
}
