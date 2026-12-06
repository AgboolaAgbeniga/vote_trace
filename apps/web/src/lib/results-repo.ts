import crypto from "node:crypto";
import type { ConsensusResult, RuleFlag } from "@votetrace/shared";
import { evaluateVerificationRules } from "@votetrace/shared";
import { electoralRepo } from "@/lib/electoral-repo";
import { evidenceStorage } from "@/lib/evidence-storage";
import { securityIntegrityRepo } from "@/lib/security-integrity-repo";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

export type PuVerificationState =
  | "NO_SUBMISSIONS"
  | "SUBMISSION_RECEIVED"
  | "UNDER_VERIFICATION"
  | "CORROBORATED_EVIDENCE"
  | "CONFLICTING_SUBMISSIONS";

export interface StateCoverageRollup {
  stateId: number;
  inecCode: string;
  name: string;
  geopoliticalZone: string;
  officialLgaCount: number;
  officialWardCount: number;
  officialPuCount: number;
  reportingPuCount: number;
  submissionCount: number;
  corroboratedPuCount: number;
  underVerificationPuCount: number;
  conflictingPuCount: number;
  coveragePct: number;
  dominantState: PuVerificationState;
}

export interface EvidenceStreamItem {
  submissionId: string;
  evidenceReferenceNo: string;
  publicShareSlug: string;
  electionId: string;
  electionTitle: string;
  pollingUnitId: string;
  pollingUnitCode: string;
  pollingUnitName: string;
  stateName: string;
  lgaName: string;
  method: string;
  status: string;
  manualComparisonStatus: string;
  serverReceivedAt: string;
}

export interface NationalOverviewResult {
  electionId: string | null;
  totalPollingUnits: number;
  reportingPollingUnits: number;
  coveragePct: number;
  totalSubmissions: number;
  corroboratedPollingUnits: number;
  underVerificationPollingUnits: number;
  conflictingPollingUnits: number;
  states: StateCoverageRollup[];
  recentEvidence: EvidenceStreamItem[];
}

export interface LgaCoverageRow {
  lgaId: number;
  inecCode: string;
  name: string;
  officialWardCount: number;
  officialPuCount: number;
  reportingPuCount: number;
  submissionCount: number;
  coveragePct: number;
}

export interface StateBreakdownResult {
  state: {
    id: number;
    inecCode: string;
    name: string;
    geopoliticalZone: string;
    officialLgaCount: number;
    officialWardCount: number;
    officialPuCount: number;
  };
  electionId: string | null;
  reportingPuCount: number;
  submissionCount: number;
  lgas: LgaCoverageRow[];
  citizenReportedPartyTotals: Array<{
    partyId: number;
    acronym: string;
    name: string;
    totalVotes: number;
    submissionCount: number;
  }>;
}

export interface LgaBreakdownResult {
  lga: {
    id: number;
    stateId: number;
    inecCode: string;
    name: string;
    officialWardCount: number;
    officialPuCount: number;
  };
  stateName: string;
  electionId: string | null;
  wards: Array<{
    wardId: number;
    inecCode: string;
    name: string;
    reportingPuCount: number;
    submissionCount: number;
  }>;
  reportingPollingUnits: Array<{
    pollingUnitId: string;
    puCode: string;
    name: string;
    wardName: string;
    submissionCount: number;
    state: PuVerificationState;
  }>;
}

export interface PollingUnitDetailResult {
  pollingUnit: {
    id: string;
    puCode: string;
    name: string;
    addressDescription: string;
    registeredVoters: number;
    stateId: number;
    stateName: string;
    lgaId: number;
    lgaName: string;
    wardId: number;
    wardName: string;
  };
  verificationState: PuVerificationState;
  consensus: ConsensusResult | null;
  officialInecRecord: {
    available: boolean;
    electionId: string | null;
    documentVersion: number | null;
    sourceDocumentUrl: string | null;
    documentSha256: string | null;
    publishedAt: string | null;
    accreditedVoters: number | null;
    totalValidVotes: number | null;
    rejectedVotes: number | null;
    totalVotesCast: number | null;
    partyVotes: Array<{
      partyId: number;
      acronym: string;
      votes: number;
    }>;
  };
  discrepancies: Array<{
    id: string;
    discrepancyCode: string;
    electionId: string;
    comparisonLevel: string;
    discrepancyCategory: string;
    humanReviewStatus: string;
    factualSummary: string;
    detectedAt: string;
  }>;
  submissions: Array<{
    id: string;
    evidenceReferenceNo: string;
    publicShareSlug: string;
    electionId: string;
    electionTitle: string;
    method: string;
    status: string;
    manualComparisonStatus: string;
    locationStatus: string;
    serverReceivedAt: string;
    manualTotals: {
      accreditedVoters: number | null;
      totalValidVotes: number | null;
      rejectedVotes: number | null;
      totalVotesCast: number | null;
    };
    partyVotes: Array<{
      partyId: number;
      acronym: string;
      votes: number;
      source: string;
    }>;
    ruleFlags: RuleFlag[];
    documents: Array<{
      id: string;
      mimeType: string;
      sha256Hash: string;
      perceptualHash: string | null;
      derivativeStatus: string;
      publicAccessState: string;
      previewUrl: string | null;
    }>;
  }>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const resultsRepo = {
  async getNationalOverview(electionId?: string): Promise<NationalOverviewResult> {
    const states = await electoralRepo.getStatesLive();
    const totalPollingUnits = states.reduce((s, x) => s + x.officialPuCount, 0);

    if (!isSupabaseServiceRoleConfigured()) {
      return {
        electionId: electionId ?? null,
        totalPollingUnits,
        reportingPollingUnits: 0,
        coveragePct: 0,
        totalSubmissions: 0,
        corroboratedPollingUnits: 0,
        underVerificationPollingUnits: 0,
        conflictingPollingUnits: 0,
        states: states.map((s) => ({
          stateId: s.id,
          inecCode: s.inecCode,
          name: s.name,
          geopoliticalZone: s.geopoliticalZone,
          officialLgaCount: s.officialLgaCount,
          officialWardCount: s.officialWardCount,
          officialPuCount: s.officialPuCount,
          reportingPuCount: 0,
          submissionCount: 0,
          corroboratedPuCount: 0,
          underVerificationPuCount: 0,
          conflictingPuCount: 0,
          coveragePct: 0,
          dominantState: "NO_SUBMISSIONS",
        })),
        recentEvidence: [],
      };
    }

    const admin = createSupabaseAdminClient();

    // Fetch confirmed public submissions (zero PII: never selects user_id)
    let subQuery = admin
      .from("result_submissions")
      .select(
        "id, evidence_reference_no, public_share_slug, election_id, polling_unit_id, method, status, manual_vs_ai_status, server_received_at, polling_units!inner(state_id, pu_code, name, states(name), local_governments(name)), elections(title)"
      )
      .neq("status", "DRAFT")
      .order("server_received_at", { ascending: false })
      .limit(1000);

    if (electionId && UUID_REGEX.test(electionId)) {
      subQuery = subQuery.eq("election_id", electionId);
    }

    let viewQuery = admin
      .from("v_polling_unit_verification")
      .select("election_id, polling_unit_id, submission_count, state")
      .limit(1000);
    if (electionId && UUID_REGEX.test(electionId)) {
      viewQuery = viewQuery.eq("election_id", electionId);
    }

    const [{ data: subRows }, { data: puStateRows }] = await Promise.all([
      subQuery,
      viewQuery,
    ]);

    const puStateMap = new Map<string, PuVerificationState>();
    for (const r of puStateRows ?? []) {
      puStateMap.set(r.polling_unit_id, r.state as PuVerificationState);
    }

    const stateStats = new Map<
      number,
      {
        puIds: Set<string>;
        submissions: number;
        corroborated: Set<string>;
        underVer: Set<string>;
        conflicting: Set<string>;
      }
    >();

    const recentEvidence: EvidenceStreamItem[] = [];

    for (const row of subRows ?? []) {
      const pu = Array.isArray(row.polling_units)
        ? row.polling_units[0]
        : row.polling_units;
      const elec = Array.isArray(row.elections)
        ? row.elections[0]
        : row.elections;
      const stId = (pu as { state_id?: number } | null)?.state_id;
      if (stId) {
        const entry = stateStats.get(stId) ?? {
          puIds: new Set<string>(),
          submissions: 0,
          corroborated: new Set<string>(),
          underVer: new Set<string>(),
          conflicting: new Set<string>(),
        };
        entry.puIds.add(row.polling_unit_id);
        entry.submissions += 1;
        const pState = puStateMap.get(row.polling_unit_id) ?? "SUBMISSION_RECEIVED";
        if (pState === "CORROBORATED_EVIDENCE") entry.corroborated.add(row.polling_unit_id);
        else if (pState === "CONFLICTING_SUBMISSIONS") entry.conflicting.add(row.polling_unit_id);
        else if (pState === "UNDER_VERIFICATION") entry.underVer.add(row.polling_unit_id);
        stateStats.set(stId, entry);
      }

      if (recentEvidence.length < 20) {
        const stObj = (pu as { states?: { name?: string } | Array<{ name?: string }> } | null)?.states;
        const lgObj = (pu as { local_governments?: { name?: string } | Array<{ name?: string }> } | null)?.local_governments;
        const stName = Array.isArray(stObj) ? stObj[0]?.name : stObj?.name;
        const lgName = Array.isArray(lgObj) ? lgObj[0]?.name : lgObj?.name;

        recentEvidence.push({
          submissionId: row.id,
          evidenceReferenceNo: row.evidence_reference_no,
          publicShareSlug: row.public_share_slug,
          electionId: row.election_id,
          electionTitle: (elec as { title?: string } | null)?.title ?? "2027 Election",
          pollingUnitId: row.polling_unit_id,
          pollingUnitCode: (pu as { pu_code?: string } | null)?.pu_code ?? "N/A",
          pollingUnitName: (pu as { name?: string } | null)?.name ?? "Polling Unit",
          stateName: stName ?? "Nigeria",
          lgaName: lgName ?? "",
          method: row.method,
          status: row.status,
          manualComparisonStatus: row.manual_vs_ai_status,
          serverReceivedAt: row.server_received_at,
        });
      }
    }

    let reportingTotal = 0;
    let totalSubmissions = 0;
    let corroboratedTotal = 0;
    let underVerTotal = 0;
    let conflictingTotal = 0;

    const stateRollups: StateCoverageRollup[] = states.map((s) => {
      const st = stateStats.get(s.id);
      const rep = st?.puIds.size ?? 0;
      const subs = st?.submissions ?? 0;
      const corr = st?.corroborated.size ?? 0;
      const uv = st?.underVer.size ?? 0;
      const conf = st?.conflicting.size ?? 0;

      reportingTotal += rep;
      totalSubmissions += subs;
      corroboratedTotal += corr;
      underVerTotal += uv;
      conflictingTotal += conf;

      const dominantState: PuVerificationState =
        conf > 0
          ? "CONFLICTING_SUBMISSIONS"
          : corr > 0
          ? "CORROBORATED_EVIDENCE"
          : uv > 0
          ? "UNDER_VERIFICATION"
          : rep > 0
          ? "SUBMISSION_RECEIVED"
          : "NO_SUBMISSIONS";

      return {
        stateId: s.id,
        inecCode: s.inecCode,
        name: s.name,
        geopoliticalZone: s.geopoliticalZone,
        officialLgaCount: s.officialLgaCount,
        officialWardCount: s.officialWardCount,
        officialPuCount: s.officialPuCount,
        reportingPuCount: rep,
        submissionCount: subs,
        corroboratedPuCount: corr,
        underVerificationPuCount: uv,
        conflictingPuCount: conf,
        coveragePct:
          s.officialPuCount > 0
            ? Number(((rep / s.officialPuCount) * 100).toFixed(4))
            : 0,
        dominantState,
      };
    });

    return {
      electionId: electionId ?? null,
      totalPollingUnits,
      reportingPollingUnits: reportingTotal,
      coveragePct:
        totalPollingUnits > 0
          ? Number(((reportingTotal / totalPollingUnits) * 100).toFixed(4))
          : 0,
      totalSubmissions,
      corroboratedPollingUnits: corroboratedTotal,
      underVerificationPollingUnits: underVerTotal,
      conflictingPollingUnits: conflictingTotal,
      states: stateRollups,
      recentEvidence,
    };
  },

  async getStateBreakdown(
    stateId: number,
    electionId?: string
  ): Promise<StateBreakdownResult | null> {
    const states = await electoralRepo.getStatesLive();
    const state = states.find((s) => s.id === stateId);
    if (!state) return null;

    const lgas = await electoralRepo.getLocalGovernmentsLive(stateId);
    if (!isSupabaseServiceRoleConfigured()) {
      return {
        state,
        electionId: electionId ?? null,
        reportingPuCount: 0,
        submissionCount: 0,
        lgas: lgas.map((l) => ({
          lgaId: l.id,
          inecCode: l.inecCode,
          name: l.name,
          officialWardCount: l.officialWardCount,
          officialPuCount: l.officialPuCount,
          reportingPuCount: 0,
          submissionCount: 0,
          coveragePct: 0,
        })),
        citizenReportedPartyTotals: [],
      };
    }

    const admin = createSupabaseAdminClient();
    let subQuery = admin
      .from("result_submissions")
      .select("id, polling_unit_id, polling_units!inner(state_id, local_government_id)")
      .eq("polling_units.state_id", stateId)
      .neq("status", "DRAFT")
      .limit(1000);
    if (electionId && UUID_REGEX.test(electionId)) {
      subQuery = subQuery.eq("election_id", electionId);
    }

    const [{ data: subRows }, allParties] = await Promise.all([
      subQuery,
      electoralRepo.getPoliticalPartiesLive(),
    ]);

    const lgaStats = new Map<number, { puIds: Set<string>; subs: number }>();
    const allPuIds = new Set<string>();
    const subIds: string[] = [];

    for (const r of subRows ?? []) {
      subIds.push(r.id);
      allPuIds.add(r.polling_unit_id);
      const pu = Array.isArray(r.polling_units)
        ? r.polling_units[0]
        : r.polling_units;
      const lgId = (pu as { local_government_id?: number } | null)?.local_government_id;
      if (lgId) {
        const e = lgaStats.get(lgId) ?? { puIds: new Set<string>(), subs: 0 };
        e.puIds.add(r.polling_unit_id);
        e.subs += 1;
        lgaStats.set(lgId, e);
      }
    }

    // Aggregate citizen-reported party totals (distinct from official INEC figures)
    const partyTotals = new Map<number, { votes: number; subs: Set<string> }>();
    if (subIds.length > 0) {
      const { data: votes } = await admin
        .from("party_vote_records")
        .select("submission_id, political_party_id, votes_numeric")
        .in("submission_id", subIds.slice(0, 200))
        .in("source", ["VERIFIED_TRANSCRIPTION", "MANUAL_ENTRY"])
        .limit(1000);

      for (const v of votes ?? []) {
        const entry = partyTotals.get(v.political_party_id) ?? {
          votes: 0,
          subs: new Set<string>(),
        };
        entry.votes += v.votes_numeric;
        if (v.submission_id) entry.subs.add(v.submission_id);
        partyTotals.set(v.political_party_id, entry);
      }
    }

    const partyById = new Map(allParties.map((p) => [p.id, p]));

    return {
      state,
      electionId: electionId ?? null,
      reportingPuCount: allPuIds.size,
      submissionCount: subIds.length,
      lgas: lgas.map((l) => {
        const st = lgaStats.get(l.id);
        const rep = st?.puIds.size ?? 0;
        const subs = st?.subs ?? 0;
        return {
          lgaId: l.id,
          inecCode: l.inecCode,
          name: l.name,
          officialWardCount: l.officialWardCount,
          officialPuCount: l.officialPuCount,
          reportingPuCount: rep,
          submissionCount: subs,
          coveragePct:
            l.officialPuCount > 0
              ? Number(((rep / l.officialPuCount) * 100).toFixed(3))
              : 0,
        };
      }),
      citizenReportedPartyTotals: [...partyTotals.entries()]
        .map(([pid, info]) => ({
          partyId: pid,
          acronym: partyById.get(pid)?.acronym ?? `P${pid}`,
          name: partyById.get(pid)?.name ?? "Political Party",
          totalVotes: info.votes,
          submissionCount: info.subs.size,
        }))
        .sort((a, b) => b.totalVotes - a.totalVotes),
    };
  },

  async getLgaBreakdown(
    lgaId: number,
    electionId?: string
  ): Promise<LgaBreakdownResult | null> {
    if (!isSupabaseServiceRoleConfigured()) return null;
    const admin = createSupabaseAdminClient();

    const { data: lgaRow } = await admin
      .from("local_governments")
      .select("id, state_id, inec_code, name, official_ward_count, official_pu_count, states(name)")
      .eq("id", lgaId)
      .maybeSingle();
    if (!lgaRow) return null;

    const wards = await electoralRepo.getWardsLive(lgaId);
    let subQuery = admin
      .from("result_submissions")
      .select(
        "id, polling_unit_id, polling_units!inner(id, pu_code, name, ward_id, local_government_id, wards(name))"
      )
      .eq("polling_units.local_government_id", lgaId)
      .neq("status", "DRAFT")
      .limit(1000);
    if (electionId && UUID_REGEX.test(electionId)) {
      subQuery = subQuery.eq("election_id", electionId);
    }

    const { data: subRows } = await subQuery;

    const wardStats = new Map<number, { puIds: Set<string>; subs: number }>();
    const puMap = new Map<
      string,
      { puCode: string; name: string; wardName: string; subs: number }
    >();

    for (const r of subRows ?? []) {
      const pu = Array.isArray(r.polling_units)
        ? r.polling_units[0]
        : r.polling_units;
      if (!pu) continue;
      const wId = (pu as { ward_id?: number }).ward_id;
      const wObj = (pu as { wards?: { name?: string } | Array<{ name?: string }> }).wards;
      const wName = (Array.isArray(wObj) ? wObj[0]?.name : wObj?.name) ?? "Ward";

      if (wId) {
        const ws = wardStats.get(wId) ?? { puIds: new Set<string>(), subs: 0 };
        ws.puIds.add(r.polling_unit_id);
        ws.subs += 1;
        wardStats.set(wId, ws);
      }

      const existing = puMap.get(r.polling_unit_id) ?? {
        puCode: (pu as { pu_code: string }).pu_code,
        name: (pu as { name: string }).name,
        wardName: wName,
        subs: 0,
      };
      existing.subs += 1;
      puMap.set(r.polling_unit_id, existing);
    }

    const stObj = lgaRow.states as { name?: string } | Array<{ name?: string }> | null;
    const stateName = (Array.isArray(stObj) ? stObj[0]?.name : stObj?.name) ?? "Nigeria";

    return {
      lga: {
        id: lgaRow.id,
        stateId: lgaRow.state_id,
        inecCode: lgaRow.inec_code,
        name: lgaRow.name,
        officialWardCount: lgaRow.official_ward_count ?? wards.length,
        officialPuCount: lgaRow.official_pu_count ?? 0,
      },
      stateName,
      electionId: electionId ?? null,
      wards: wards.map((w) => {
        const ws = wardStats.get(w.id);
        return {
          wardId: w.id,
          inecCode: w.inecCode,
          name: w.name,
          reportingPuCount: ws?.puIds.size ?? 0,
          submissionCount: ws?.subs ?? 0,
        };
      }),
      reportingPollingUnits: [...puMap.entries()].map(([id, info]) => ({
        pollingUnitId: id,
        puCode: info.puCode,
        name: info.name,
        wardName: info.wardName,
        submissionCount: info.subs,
        state: "SUBMISSION_RECEIVED",
      })),
    };
  },

  async getPollingUnitDetail(
    pollingUnitIdOrCode: string,
    electionId?: string
  ): Promise<PollingUnitDetailResult | null> {
    const pu = await electoralRepo.getPollingUnitByIdOrCodeLive(pollingUnitIdOrCode);
    if (!pu) return null;

    if (!isSupabaseServiceRoleConfigured()) {
      return {
        pollingUnit: {
          id: pu.id,
          puCode: pu.puCode,
          name: pu.name,
          addressDescription: pu.addressDescription,
          registeredVoters: pu.registeredVoters,
          stateId: pu.stateId,
          stateName: pu.stateName,
          lgaId: pu.localGovernmentId,
          lgaName: pu.lgaName,
          wardId: pu.wardId,
          wardName: pu.wardName,
        },
        verificationState: "NO_SUBMISSIONS",
        consensus: null,
        officialInecRecord: {
          available: false,
          electionId: null,
          documentVersion: null,
          sourceDocumentUrl: null,
          documentSha256: null,
          publishedAt: null,
          accreditedVoters: null,
          totalValidVotes: null,
          rejectedVotes: null,
          totalVotesCast: null,
          partyVotes: [],
        },
        discrepancies: [],
        submissions: [],
      };
    }

    const admin = createSupabaseAdminClient();
    let subQuery = admin
      .from("result_submissions")
      .select(
        "id, evidence_reference_no, public_share_slug, election_id, method, status, manual_vs_ai_status, location_status, server_received_at, manual_accredited_voters, manual_valid_votes, manual_rejected_votes, manual_total_votes_cast, elections(title)"
      )
      .eq("polling_unit_id", pu.id)
      .neq("status", "DRAFT")
      .order("server_received_at", { ascending: false })
      .limit(100);

    if (electionId && UUID_REGEX.test(electionId)) {
      subQuery = subQuery.eq("election_id", electionId);
    }

    let verQuery = admin
      .from("verification_records")
      .select("decision, consensus_report, created_at")
      .eq("polling_unit_id", pu.id)
      .order("created_at", { ascending: false })
      .limit(1);

    let officialQuery = admin
      .from("official_inec_results")
      .select("*")
      .eq("polling_unit_id", pu.id)
      .order("document_version", { ascending: false })
      .limit(1);

    let discQuery = admin
      .from("discrepancy_reports")
      .select(
        "id, discrepancy_code, election_id, comparison_level, discrepancy_category, human_review_status, ai_explanation, detected_at"
      )
      .eq("polling_unit_id", pu.id)
      .order("detected_at", { ascending: false })
      .limit(20);

    if (electionId && UUID_REGEX.test(electionId)) {
      verQuery = verQuery.eq("election_id", electionId);
      officialQuery = officialQuery.eq("election_id", electionId);
      discQuery = discQuery.eq("election_id", electionId);
    }

    const [
      { data: subRows },
      { data: verRows },
      { data: officialRows },
      { data: discRows },
      allParties,
    ] = await Promise.all([
      subQuery,
      verQuery,
      officialQuery,
      discQuery,
      electoralRepo.getPoliticalPartiesLive(),
    ]);

    const officialRow = officialRows?.[0] ?? null;
    const { data: officialVoteRows } = officialRow
      ? await admin
          .from("party_vote_records")
          .select("political_party_id, votes_numeric")
          .eq("official_result_id", officialRow.id)
          .eq("source", "OFFICIAL_INEC")
      : { data: [] };

    const partyById = new Map(allParties.map((p) => [p.id, p]));
    const subIds = (subRows ?? []).map((s) => s.id);

    const [{ data: docRows }, { data: voteRows }] =
      subIds.length > 0
        ? await Promise.all([
            admin.from("result_documents").select("*").in("submission_id", subIds),
            admin
              .from("party_vote_records")
              .select("submission_id, political_party_id, votes_numeric, source")
              .in("submission_id", subIds)
              .in("source", ["MANUAL_ENTRY", "VERIFIED_TRANSCRIPTION"]),
          ])
        : [{ data: [] }, { data: [] }];

    const submissions = await Promise.all(
      (subRows ?? []).map(async (s) => {
        const sVotes = (voteRows ?? [])
          .filter((v) => v.submission_id === s.id)
          .map((v) => ({
            partyId: v.political_party_id,
            acronym: partyById.get(v.political_party_id)?.acronym ?? `P${v.political_party_id}`,
            votes: v.votes_numeric,
            source: v.source,
          }));

        const sDocs = await Promise.all(
          (docRows ?? [])
            .filter((d) => d.submission_id === s.id)
            .map(async (d) => {
              const accessState = d.public_access_state ?? "PUBLIC";
              return {
                id: d.id,
                mimeType: d.original_mime_type,
                sha256Hash: d.sha256_hash,
                perceptualHash: d.perceptual_hash ?? null,
                derivativeStatus: d.derivative_status ?? "PENDING",
                publicAccessState: accessState,
                previewUrl:
                  accessState === "PUBLIC" &&
                  d.derivative_storage_key &&
                  d.derivative_status === "READY"
                    ? await evidenceStorage.createSignedDerivativeUrl(
                        d.derivative_storage_key,
                        300
                      )
                    : null,
              };
            })
        );

        const ruleFlags = evaluateVerificationRules({
          expectedPuCode: pu.puCode,
          registeredVoters: pu.registeredVoters,
          tally:
            s.method !== "PHOTO_ONLY"
              ? {
                  puCode: pu.puCode,
                  accreditedVoters: s.manual_accredited_voters,
                  totalValidVotes: s.manual_valid_votes,
                  rejectedVotes: s.manual_rejected_votes,
                  totalVotesCast: s.manual_total_votes_cast,
                  partyVotes: sVotes
                    .filter((v) => v.source === "MANUAL_ENTRY")
                    .map((v) => ({ partyId: v.partyId, votes: v.votes })),
                }
              : null,
        });

        const elec = Array.isArray(s.elections) ? s.elections[0] : s.elections;

        return {
          id: s.id,
          evidenceReferenceNo: s.evidence_reference_no,
          publicShareSlug: s.public_share_slug,
          electionId: s.election_id,
          electionTitle: (elec as { title?: string } | null)?.title ?? "2027 Election",
          method: s.method,
          status: s.status,
          manualComparisonStatus: s.manual_vs_ai_status,
          locationStatus: s.location_status,
          serverReceivedAt: s.server_received_at,
          manualTotals: {
            accreditedVoters: s.manual_accredited_voters,
            totalValidVotes: s.manual_valid_votes,
            rejectedVotes: s.manual_rejected_votes,
            totalVotesCast: s.manual_total_votes_cast,
          },
          partyVotes: sVotes,
          ruleFlags,
          documents: sDocs,
        };
      })
    );

    const latestVer = verRows?.[0] ?? null;
    const consensus =
      latestVer?.consensus_report &&
      typeof latestVer.consensus_report === "object" &&
      "puState" in latestVer.consensus_report
        ? (latestVer.consensus_report as ConsensusResult)
        : null;

    const verificationState: PuVerificationState = consensus
      ? consensus.puState
      : submissions.length === 0
      ? "NO_SUBMISSIONS"
      : submissions.some((s) =>
          ["AWAITING_TRANSCRIPTION", "PROCESSING_AI", "FLAGGED_FOR_REVIEW"].includes(
            s.status
          )
        )
      ? "UNDER_VERIFICATION"
      : "SUBMISSION_RECEIVED";

    return {
      pollingUnit: {
        id: pu.id,
        puCode: pu.puCode,
        name: pu.name,
        addressDescription: pu.addressDescription,
        registeredVoters: pu.registeredVoters,
        stateId: pu.stateId,
        stateName: pu.stateName,
        lgaId: pu.localGovernmentId,
        lgaName: pu.lgaName,
        wardId: pu.wardId,
        wardName: pu.wardName,
      },
      verificationState,
      consensus,
      officialInecRecord: officialRow
        ? {
            available: true,
            electionId: officialRow.election_id ?? null,
            documentVersion: officialRow.document_version ?? 1,
            sourceDocumentUrl: officialRow.source_document_url ?? null,
            documentSha256: officialRow.document_sha256 ?? null,
            publishedAt: officialRow.published_at ?? null,
            accreditedVoters: officialRow.accredited_voters ?? null,
            totalValidVotes: officialRow.total_valid_votes ?? null,
            rejectedVotes: officialRow.rejected_votes ?? null,
            totalVotesCast: officialRow.total_votes_cast ?? null,
            partyVotes: (officialVoteRows ?? []).map((v) => ({
              partyId: v.political_party_id,
              acronym:
                partyById.get(v.political_party_id)?.acronym ??
                `P${v.political_party_id}`,
              votes: v.votes_numeric,
            })),
          }
        : {
            available: false,
            electionId: null,
            documentVersion: null,
            sourceDocumentUrl: null,
            documentSha256: null,
            publishedAt: null,
            accreditedVoters: null,
            totalValidVotes: null,
            rejectedVotes: null,
            totalVotesCast: null,
            partyVotes: [],
          },
      discrepancies: (discRows ?? []).map((d) => ({
        id: d.id,
        discrepancyCode: d.discrepancy_code,
        electionId: d.election_id,
        comparisonLevel: d.comparison_level,
        discrepancyCategory: d.discrepancy_category,
        humanReviewStatus: d.human_review_status,
        factualSummary: d.ai_explanation,
        detectedAt: d.detected_at,
      })),
      submissions,
    };
  },

  async buildEvidenceBundle(
    pollingUnitIdOrCode: string,
    electionId?: string
  ): Promise<Record<string, unknown> | null> {
    const detail = await this.getPollingUnitDetail(pollingUnitIdOrCode, electionId);
    if (!detail) return null;

    const [checkpoints, submissionsWithProofs] = await Promise.all([
      securityIntegrityRepo.listCheckpoints(1),
      Promise.all(
        detail.submissions.map(async (s) => ({
          ...s,
          // Strip ephemeral signed URLs from the deterministic hashable bundle
          documents: await Promise.all(
            s.documents.map(async ({ previewUrl: _omit, ...doc }) => ({
              ...doc,
              merkleInclusion: await securityIntegrityRepo
                .findDocumentInclusionProof(doc.sha256Hash)
                .catch(() => null),
            }))
          ),
        }))
      ),
    ]);

    const latestCheckpoint = checkpoints[0] ?? null;
    const generatedAt = new Date().toISOString();
    const corePayload = {
      schemaVersion: "votetrace-evidence-bundle-1.1",
      generatedAt,
      sourceAttribution:
        "Electoral geography and party/candidate reference data credited to INEC Nigeria (inecnigeria.org). Citizen submissions are independent civic records, distinct from official INEC results.",
      neutralityNotice:
        "VoteTrace Nigeria never declares or projects election winners. All corroborated and conflicting records are preserved.",
      evidenceActSection84Statement:
        "All uploaded artifacts are sealed with SHA-256 digests on receipt, logged to an append-only hash-chained audit ledger, and anchored to RFC 6962 Merkle checkpoints.",
      latestIntegrityCheckpoint: latestCheckpoint
        ? {
            checkpointCode: latestCheckpoint.checkpointCode,
            merkleRoot: latestCheckpoint.merkleRoot,
            headEventHash: latestCheckpoint.headEventHash,
            rfc3161Status: latestCheckpoint.rfc3161Status,
            createdAt: latestCheckpoint.createdAt,
          }
        : null,
      pollingUnit: detail.pollingUnit,
      verificationState: detail.verificationState,
      consensus: detail.consensus,
      officialInecRecord: detail.officialInecRecord,
      discrepancies: detail.discrepancies,
      submissions: submissionsWithProofs,
    };

    const manifestSha256 = crypto
      .createHash("sha256")
      .update(JSON.stringify(corePayload))
      .digest("hex");

    return {
      ...corePayload,
      integrityManifest: {
        algorithm: "SHA-256",
        bundleSha256: manifestSha256,
        offlineVerificationNote:
          "Recompute SHA-256 over the JSON object excluding integrityManifest to verify this bundle has not been altered.",
      },
    };
  },
};
