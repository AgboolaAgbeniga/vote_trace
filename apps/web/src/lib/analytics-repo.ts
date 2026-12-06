import {
  buildCompletenessDisclaimer,
  buildRefusalResponse,
  classifyAssistantPrompt,
  formatSignedDelta,
  MAX_ASSISTANT_QUERY_LENGTH,
  type AssistantChartSpec,
  type AssistantCitation,
  type AssistantQueryResponse,
  type AssistantTableSpec,
  type ElectionCategory,
} from "@votetrace/shared";
import { electoralRepo } from "@/lib/electoral-repo";
import { reconciliationRepo } from "@/lib/reconciliation-repo";
import { resultsRepo } from "@/lib/results-repo";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ZoneCoverageMetric {
  zone: string;
  stateCount: number;
  officialPuCount: number;
  reportingPuCount: number;
  corroboratedPuCount: number;
  conflictingPuCount: number;
  coveragePct: number;
}

export interface AnalyticsOverviewResult {
  generatedAt: string;
  electionId: string | null;
  stateId: number | null;
  totalPollingUnits: number;
  reportingPollingUnits: number;
  coveragePct: number;
  totalSubmissions: number;
  corroboratedPollingUnits: number;
  underVerificationPollingUnits: number;
  conflictingPollingUnits: number;
  zoneCoverage: ZoneCoverageMetric[];
  methodBreakdown: Array<{ method: string; count: number }>;
  discrepancyByLevel: Array<{ level: string; count: number }>;
  discrepancyByCategory: Array<{ category: string; count: number }>;
  contestProfile2027: {
    totalCandidacies: number;
    registeredPartyCount: number;
    byCategory: Array<{ category: string; label: string; count: number }>;
    topParties: Array<{ acronym: string; name: string; count: number }>;
  };
  completenessDisclaimer: string;
}

const CATEGORY_LABELS: Record<ElectionCategory, string> = {
  PRESIDENTIAL: "Presidential",
  GOVERNORSHIP: "Governorship",
  SENATORIAL: "Senatorial",
  HOUSE_OF_REPS: "House of Reps",
  STATE_HOUSE_OF_ASSEMBLY: "State Assembly",
};

// 60-second in-memory cache for static 2027 INEC candidacy distribution rollups
let cachedContestProfile: {
  expiresAt: number;
  data: AnalyticsOverviewResult["contestProfile2027"];
} | null = null;

async function getContestProfile2027(): Promise<
  AnalyticsOverviewResult["contestProfile2027"]
> {
  if (cachedContestProfile && Date.now() < cachedContestProfile.expiresAt) {
    return cachedContestProfile.data;
  }

  const parties = await electoralRepo.getPoliticalPartiesLive();
  const partyById = new Map(parties.map((p) => [p.id, p]));

  if (!isSupabaseServiceRoleConfigured()) {
    return {
      totalCandidacies: 0,
      registeredPartyCount: parties.length,
      byCategory: [],
      topParties: [],
    };
  }

  const admin = createSupabaseAdminClient();
  const { data: elections } = await admin
    .from("elections")
    .select("id, category")
    .eq("election_year", 2027);

  const electionCategoryById = new Map<string, ElectionCategory>();
  for (const e of elections ?? []) {
    electionCategoryById.set(e.id, e.category as ElectionCategory);
  }

  const catCounts = new Map<ElectionCategory, number>();
  const partyCounts = new Map<number, number>();
  let totalCandidacies = 0;

  // Paginate lightweight (election_id, political_party_id) pairs in 1,000-row chunks
  const pageSize = 1000;
  for (let offset = 0; offset < 25000; offset += pageSize) {
    const { data, error } = await admin
      .from("candidacies")
      .select("election_id, political_party_id")
      .eq("is_current", true)
      .range(offset, offset + pageSize - 1);

    if (error || !data || data.length === 0) break;
    for (const row of data) {
      totalCandidacies += 1;
      const cat = electionCategoryById.get(row.election_id);
      if (cat) catCounts.set(cat, (catCounts.get(cat) ?? 0) + 1);
      partyCounts.set(
        row.political_party_id,
        (partyCounts.get(row.political_party_id) ?? 0) + 1
      );
    }
    if (data.length < pageSize) break;
  }

  const categoryOrder: ElectionCategory[] = [
    "PRESIDENTIAL",
    "GOVERNORSHIP",
    "SENATORIAL",
    "HOUSE_OF_REPS",
    "STATE_HOUSE_OF_ASSEMBLY",
  ];

  const data: AnalyticsOverviewResult["contestProfile2027"] = {
    totalCandidacies,
    registeredPartyCount: parties.length,
    byCategory: categoryOrder.map((c) => ({
      category: c,
      label: CATEGORY_LABELS[c],
      count: catCounts.get(c) ?? 0,
    })),
    topParties: [...partyCounts.entries()]
      .map(([pid, count]) => ({
        acronym: partyById.get(pid)?.acronym ?? `P${pid}`,
        name: partyById.get(pid)?.name ?? "Political Party",
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12),
  };

  cachedContestProfile = { expiresAt: Date.now() + 60_000, data };
  return data;
}

export const analyticsRepo = {
  async getAnalyticsOverview(filters?: {
    electionId?: string;
    stateId?: number;
  }): Promise<AnalyticsOverviewResult> {
    const electionId =
      filters?.electionId && UUID_REGEX.test(filters.electionId)
        ? filters.electionId
        : undefined;
    const stateId = filters?.stateId;

    const [national, discrepancies, contestProfile2027] = await Promise.all([
      resultsRepo.getNationalOverview(electionId),
      reconciliationRepo.listDiscrepancies({
        electionId,
        stateId,
        limit: 250,
      }),
      getContestProfile2027(),
    ]);

    const filteredStates = stateId
      ? national.states.filter((s) => s.stateId === stateId)
      : national.states;

    const zoneMap = new Map<
      string,
      {
        stateCount: number;
        officialPuCount: number;
        reportingPuCount: number;
        corroboratedPuCount: number;
        conflictingPuCount: number;
      }
    >();

    for (const s of filteredStates) {
      const entry = zoneMap.get(s.geopoliticalZone) ?? {
        stateCount: 0,
        officialPuCount: 0,
        reportingPuCount: 0,
        corroboratedPuCount: 0,
        conflictingPuCount: 0,
      };
      entry.stateCount += 1;
      entry.officialPuCount += s.officialPuCount;
      entry.reportingPuCount += s.reportingPuCount;
      entry.corroboratedPuCount += s.corroboratedPuCount;
      entry.conflictingPuCount += s.conflictingPuCount;
      zoneMap.set(s.geopoliticalZone, entry);
    }

    const zoneCoverage: ZoneCoverageMetric[] = [...zoneMap.entries()]
      .map(([zone, z]) => ({
        zone,
        stateCount: z.stateCount,
        officialPuCount: z.officialPuCount,
        reportingPuCount: z.reportingPuCount,
        corroboratedPuCount: z.corroboratedPuCount,
        conflictingPuCount: z.conflictingPuCount,
        coveragePct:
          z.officialPuCount > 0
            ? Number(((z.reportingPuCount / z.officialPuCount) * 100).toFixed(3))
            : 0,
      }))
      .sort((a, b) => b.officialPuCount - a.officialPuCount);

    // Submission method breakdown (zero-PII)
    const methodCounts: Record<string, number> = {
      COMBINED: 0,
      PHOTO_ONLY: 0,
      MANUAL_ONLY: 0,
    };
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      let q = admin
        .from("result_submissions")
        .select("method, polling_units!inner(state_id)")
        .neq("status", "DRAFT")
        .limit(1000);
      if (electionId) q = q.eq("election_id", electionId);
      if (stateId) q = q.eq("polling_units.state_id", stateId);
      const { data: rows } = await q;
      for (const r of rows ?? []) {
        const m = String(r.method);
        methodCounts[m] = (methodCounts[m] ?? 0) + 1;
      }
    }

    const levelCounts = new Map<string, number>();
    const catCounts = new Map<string, number>();
    for (const d of discrepancies) {
      levelCounts.set(
        d.comparisonLevel,
        (levelCounts.get(d.comparisonLevel) ?? 0) + 1
      );
      catCounts.set(
        d.discrepancyCategory,
        (catCounts.get(d.discrepancyCategory) ?? 0) + 1
      );
    }

    const totalPus = filteredStates.reduce((a, s) => a + s.officialPuCount, 0);
    const reportingPus = filteredStates.reduce(
      (a, s) => a + s.reportingPuCount,
      0
    );
    const corroboratedPus = filteredStates.reduce(
      (a, s) => a + s.corroboratedPuCount,
      0
    );
    const underVerPus = filteredStates.reduce(
      (a, s) => a + s.underVerificationPuCount,
      0
    );
    const conflictingPus = filteredStates.reduce(
      (a, s) => a + s.conflictingPuCount,
      0
    );
    const totalSubs = filteredStates.reduce((a, s) => a + s.submissionCount, 0);

    const scopeLabel =
      stateId && filteredStates[0]
        ? `in ${filteredStates[0].name} State`
        : "nationwide";

    return {
      generatedAt: new Date().toISOString(),
      electionId: electionId ?? null,
      stateId: stateId ?? null,
      totalPollingUnits: totalPus,
      reportingPollingUnits: reportingPus,
      coveragePct:
        totalPus > 0 ? Number(((reportingPus / totalPus) * 100).toFixed(4)) : 0,
      totalSubmissions: totalSubs,
      corroboratedPollingUnits: corroboratedPus,
      underVerificationPollingUnits: underVerPus,
      conflictingPollingUnits: conflictingPus,
      zoneCoverage,
      methodBreakdown: Object.entries(methodCounts).map(([method, count]) => ({
        method,
        count,
      })),
      discrepancyByLevel: [...levelCounts.entries()].map(([level, count]) => ({
        level,
        count,
      })),
      discrepancyByCategory: [...catCounts.entries()].map(
        ([category, count]) => ({
          category,
          count,
        })
      ),
      contestProfile2027,
      completenessDisclaimer: buildCompletenessDisclaimer({
        reportingPollingUnits: reportingPus,
        totalPollingUnits: totalPus,
        underVerificationPollingUnits: underVerPus,
        scopeLabel,
      }),
    };
  },

  async answerAssistantQuery(
    rawQuery: string,
    context?: { electionId?: string; stateId?: number }
  ): Promise<AssistantQueryResponse> {
    const query = (rawQuery ?? "").trim();
    if (!query || query.length > MAX_ASSISTANT_QUERY_LENGTH) {
      throw new Error(
        `Query must be between 1 and ${MAX_ASSISTANT_QUERY_LENGTH} characters.`
      );
    }

    const classification = classifyAssistantPrompt(query);
    const electionId =
      context?.electionId && UUID_REGEX.test(context.electionId)
        ? context.electionId
        : undefined;

    const overview = await this.getAnalyticsOverview({
      electionId,
      stateId: context?.stateId,
    });

    // 1. Hard Refusals (Rule 15, Section 11, Section 13)
    if (!classification.allowed && classification.refusalStatus) {
      return buildRefusalResponse(
        classification.refusalStatus,
        overview.completenessDisclaimer
      );
    }

    const states = await electoralRepo.getStatesLive();
    const matchedState = classification.entities.stateName
      ? states.find(
          (s) =>
            s.name.toUpperCase() ===
            classification.entities.stateName!.toUpperCase()
        ) ?? null
      : context?.stateId
      ? states.find((s) => s.id === context.stateId) ?? null
      : null;

    const tool = classification.tool ?? "get_national_coverage";

    // 2. Execute Matched Read-Only Analytical Tool
    if (tool === "get_national_coverage") {
      const tableSpec: AssistantTableSpec = {
        title: "Polling-Unit Coverage by Geopolitical Zone",
        columns: [
          "Geopolitical Zone",
          "States",
          "Official INEC PUs",
          "Reporting PUs",
          "Corroborated",
          "Coverage %",
        ],
        rows: overview.zoneCoverage.map((z) => [
          z.zone,
          z.stateCount,
          z.officialPuCount.toLocaleString(),
          z.reportingPuCount.toLocaleString(),
          z.corroboratedPuCount.toLocaleString(),
          `${z.coveragePct.toFixed(2)}%`,
        ]),
      };

      const chartSpec: AssistantChartSpec = {
        title: "Official INEC Polling Units by Geopolitical Zone",
        subtitle: "Total registered INEC polling units across all 36 States + FCT",
        unitLabel: "PUs",
        bars: overview.zoneCoverage.map((z) => ({
          label: z.zone,
          value: z.officialPuCount,
          secondaryLabel: `${z.reportingPuCount} reporting (${z.coveragePct.toFixed(2)}%)`,
          tone: z.reportingPuCount > 0 ? "green" : "white",
        })),
      };

      return {
        status: "ANSWERED",
        toolUsed: "get_national_coverage",
        executionMode: "DETERMINISTIC_SQL",
        answerText: `Nationwide, VoteTrace tracks ${overview.totalPollingUnits.toLocaleString()} official INEC polling units across 36 States and FCT. Confirmed citizen submissions currently cover ${overview.reportingPollingUnits.toLocaleString()} polling units (${overview.coveragePct.toFixed(2)}%), with ${overview.corroboratedPollingUnits.toLocaleString()} corroborated, ${overview.underVerificationPollingUnits.toLocaleString()} under verification, and ${overview.conflictingPollingUnits.toLocaleString()} showing conflicting clusters.`,
        completenessDisclaimer: overview.completenessDisclaimer,
        citations: [
          {
            kind: "DASHBOARD",
            label: "National Transparency Dashboard",
            href: "/dashboard",
            detail: `${overview.totalPollingUnits.toLocaleString()} polling units across 6 geopolitical zones`,
          },
          {
            kind: "DASHBOARD",
            label: "Interactive Nigeria Electoral Map",
            href: "/map",
            detail: "State-by-state verification status map",
          },
        ],
        tableSpec,
        chartSpec,
        followUpPrompts: [
          "Show Lagos State reporting summary",
          "List 2027 Presidential candidates and running mates",
          "Compare citizen evidence vs official INEC discrepancies",
        ],
      };
    }

    if (tool === "get_state_lga_summary") {
      if (!matchedState) {
        return this.answerAssistantQuery("national coverage", context);
      }

      const breakdown = await resultsRepo.getStateBreakdown(
        matchedState.id,
        electionId
      );
      if (!breakdown) {
        return this.answerAssistantQuery("national coverage", context);
      }

      const stateDisclaimer = buildCompletenessDisclaimer({
        reportingPollingUnits: breakdown.reportingPuCount,
        totalPollingUnits: breakdown.state.officialPuCount,
        underVerificationPollingUnits: 0,
        scopeLabel: `in ${breakdown.state.name} State`,
      });

      const topLgas = [...breakdown.lgas]
        .sort((a, b) => b.officialPuCount - a.officialPuCount)
        .slice(0, 12);

      const tableSpec: AssistantTableSpec = {
        title: `${breakdown.state.name} State LGA Coverage (${breakdown.lgas.length} LGAs)`,
        columns: [
          "LGA Name",
          "INEC Code",
          "Wards",
          "Official PUs",
          "Reporting PUs",
          "Coverage %",
        ],
        rows: topLgas.map((l) => [
          l.name,
          l.inecCode,
          l.officialWardCount,
          l.officialPuCount.toLocaleString(),
          l.reportingPuCount.toLocaleString(),
          `${l.coveragePct.toFixed(2)}%`,
        ]),
      };

      const chartSpec: AssistantChartSpec = {
        title: `Largest LGAs in ${breakdown.state.name} by Official Polling Units`,
        subtitle: `Showing top ${topLgas.length} of ${breakdown.lgas.length} LGAs`,
        unitLabel: "PUs",
        bars: topLgas.slice(0, 8).map((l) => ({
          label: l.name,
          value: l.officialPuCount,
          secondaryLabel: `${l.reportingPuCount} reporting`,
          tone: l.reportingPuCount > 0 ? "green" : "white",
        })),
      };

      return {
        status: "ANSWERED",
        toolUsed: "get_state_lga_summary",
        executionMode: "DETERMINISTIC_SQL",
        answerText: `${breakdown.state.name} State (${breakdown.state.geopoliticalZone}) has ${breakdown.state.officialLgaCount} Local Government Areas, ${breakdown.state.officialWardCount.toLocaleString()} Wards, and ${breakdown.state.officialPuCount.toLocaleString()} official INEC polling units. Confirmed citizen submissions currently cover ${breakdown.reportingPuCount.toLocaleString()} polling units (${breakdown.submissionCount.toLocaleString()} total submissions).`,
        completenessDisclaimer: stateDisclaimer,
        citations: [
          {
            kind: "DASHBOARD",
            label: `${breakdown.state.name} State Dashboard Drill-Down`,
            href: "/dashboard",
            detail: `${breakdown.state.officialLgaCount} LGAs | ${breakdown.state.officialPuCount.toLocaleString()} PUs`,
          },
          {
            kind: "ELECTION_CONTEST",
            label: `${breakdown.state.name} 2027 Candidates`,
            href: `/candidates?state_id=${breakdown.state.id}`,
            detail: "Official 2027 INEC candidate lists for this state",
          },
        ],
        tableSpec,
        chartSpec,
        followUpPrompts: [
          `Show 2027 Governorship candidates in ${breakdown.state.name}`,
          `Compare citizen evidence vs official INEC discrepancies in ${breakdown.state.name}`,
          "Show polling units with conflicting submissions",
        ],
      };
    }

    if (tool === "get_candidates_by_election") {
      const parties = await electoralRepo.getPoliticalPartiesLive();
      const matchedParty = classification.entities.partyAcronym
        ? parties.find(
            (p) =>
              p.acronym.toUpperCase() ===
              classification.entities.partyAcronym!.toUpperCase()
          ) ?? null
        : null;

      const candidacies = await electoralRepo.getCandidaciesLive({
        category: classification.entities.electionCategory ?? undefined,
        stateId: matchedState?.id,
        partyId: matchedParty?.id,
        query: classification.entities.candidateSearchTerm ?? undefined,
        includeHistory: false,
      });

      const shown = candidacies.slice(0, 25);
      const scopeParts = [
        classification.entities.electionCategory
          ? CATEGORY_LABELS[classification.entities.electionCategory]
          : "All 2027 Categories",
        matchedState ? `${matchedState.name} State` : null,
        matchedParty ? `Party ${matchedParty.acronym}` : null,
      ].filter(Boolean);

      const tableSpec: AssistantTableSpec = {
        title: `Official 2027 INEC Candidacies (${scopeParts.join(" | ")})`,
        columns: [
          "Party",
          "Candidate",
          "Running Mate / Deputy",
          "Contest",
          "State",
        ],
        rows: shown.map((c) => [
          c.party.acronym,
          c.candidate.fullName,
          c.runningMate?.fullName ?? "N/A",
          CATEGORY_LABELS[c.electionCategory] ?? c.electionCategory,
          c.stateName ?? "National",
        ]),
      };

      const partyTally = new Map<string, number>();
      for (const c of candidacies) {
        partyTally.set(
          c.party.acronym,
          (partyTally.get(c.party.acronym) ?? 0) + 1
        );
      }

      const chartSpec: AssistantChartSpec | null =
        partyTally.size > 1
          ? {
              title: "Matched 2027 Candidacies by Political Party",
              subtitle: `Across ${candidacies.length.toLocaleString()} matching official INEC records`,
              unitLabel: "tickets",
              bars: [...partyTally.entries()]
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([acr, count]) => ({
                  label: acr,
                  value: count,
                  tone: "green",
                })),
            }
          : null;

      const citations: AssistantCitation[] = [
        {
          kind: "ELECTION_CONTEST",
          label: "2027 Official INEC Candidate Directory",
          href: "/candidates",
          detail: `${overview.contestProfile2027.totalCandidacies.toLocaleString()} live 2027 candidacies across ${overview.contestProfile2027.registeredPartyCount} parties`,
        },
        {
          kind: "ELECTION_CONTEST",
          label: "Registered Political Parties Directory",
          href: "/parties",
          detail: `${parties.length} INEC registered political parties`,
        },
      ];

      return {
        status: "ANSWERED",
        toolUsed: "get_candidates_by_election",
        executionMode: "DETERMINISTIC_SQL",
        answerText:
          candidacies.length > 0
            ? `Found ${candidacies.length.toLocaleString()} official 2027 INEC candidacy record(s) matching ${scopeParts.join(", ")}. Showing the first ${shown.length} records below, credited to INEC Nigeria (inecnigeria.org).`
            : `No official 2027 INEC candidacy records matched ${scopeParts.join(", ")}. Try broadening the state, category, or party acronym filter.`,
        completenessDisclaimer: overview.completenessDisclaimer,
        citations,
        tableSpec: shown.length > 0 ? tableSpec : null,
        chartSpec,
        followUpPrompts: [
          "List 2027 Presidential candidates and running mates",
          "Show 2027 Governorship candidates in Lagos",
          "Show national polling-unit coverage by geopolitical zone",
        ],
      };
    }

    if (tool === "list_conflicting_polling_units") {
      const rows: Array<{
        pollingUnitId: string;
        puCode: string;
        puName: string;
        stateName: string;
        lgaName: string;
        submissionCount: number;
      }> = [];

      if (isSupabaseServiceRoleConfigured()) {
        const admin = createSupabaseAdminClient();
        let q = admin
          .from("v_polling_unit_verification")
          .select(
            "polling_unit_id, submission_count, polling_units!inner(pu_code, name, state_id, states(name), local_governments(name))"
          )
          .eq("state", "CONFLICTING_SUBMISSIONS")
          .limit(30);
        if (electionId) q = q.eq("election_id", electionId);
        if (matchedState) q = q.eq("polling_units.state_id", matchedState.id);
        const { data } = await q;

        for (const r of data ?? []) {
          const pu = Array.isArray(r.polling_units)
            ? r.polling_units[0]
            : r.polling_units;
          if (!pu) continue;
          const stObj = (pu as { states?: { name?: string } | Array<{ name?: string }> }).states;
          const lgObj = (pu as { local_governments?: { name?: string } | Array<{ name?: string }> }).local_governments;
          rows.push({
            pollingUnitId: r.polling_unit_id,
            puCode: (pu as { pu_code: string }).pu_code,
            puName: (pu as { name: string }).name,
            stateName:
              (Array.isArray(stObj) ? stObj[0]?.name : stObj?.name) ?? "Nigeria",
            lgaName:
              (Array.isArray(lgObj) ? lgObj[0]?.name : lgObj?.name) ?? "",
            submissionCount: r.submission_count,
          });
        }
      }

      return {
        status: "ANSWERED",
        toolUsed: "list_conflicting_polling_units",
        executionMode: "DETERMINISTIC_SQL",
        answerText:
          rows.length > 0
            ? `Found ${rows.length} polling unit(s) with competing citizen submission clusters${
                matchedState ? ` in ${matchedState.name} State` : " nationwide"
              }. VoteTrace preserves every competing cluster side-by-side without deleting minority reports.`
            : `Zero polling units currently have conflicting citizen submission clusters${
                matchedState ? ` in ${matchedState.name} State` : " nationwide"
              }. All competing records are preserved automatically whenever independent submissions diverge.`,
        completenessDisclaimer: overview.completenessDisclaimer,
        citations:
          rows.length > 0
            ? rows.slice(0, 8).map((r) => ({
                kind: "POLLING_UNIT" as const,
                label: `PU ${r.puCode} (${r.stateName})`,
                href: `/results/polling-unit/${encodeURIComponent(r.pollingUnitId)}`,
                detail: `${r.submissionCount} submissions | ${r.puName}`,
              }))
            : [
                {
                  kind: "DASHBOARD",
                  label: "National Transparency Dashboard",
                  href: "/dashboard",
                  detail: "Inspect live verification states across all 37 states",
                },
              ],
        tableSpec:
          rows.length > 0
            ? {
                title: "Polling Units with Competing Submission Clusters",
                columns: ["PU Code", "Polling Unit", "State", "LGA", "Submissions"],
                rows: rows.map((r) => [
                  r.puCode,
                  r.puName,
                  r.stateName,
                  r.lgaName,
                  r.submissionCount,
                ]),
              }
            : null,
        chartSpec: null,
        followUpPrompts: [
          "Compare citizen evidence vs official INEC discrepancies",
          "List polling units with missing photo evidence",
          "Show national polling-unit coverage by geopolitical zone",
        ],
      };
    }

    if (tool === "compare_citizen_vs_inec") {
      if (classification.entities.discrepancyCode) {
        const single = await reconciliationRepo.getDiscrepancyByIdOrCode(
          classification.entities.discrepancyCode
        );
        if (single) {
          return {
            status: "ANSWERED",
            toolUsed: "compare_citizen_vs_inec",
            executionMode: "DETERMINISTIC_SQL",
            answerText: `${single.discrepancyCode} (${single.comparisonLevel.replaceAll("_", " ")} | ${single.humanReviewStatus.replaceAll("_", " ")}): ${single.factualSummary}`,
            completenessDisclaimer: overview.completenessDisclaimer,
            citations: [
              {
                kind: "DISCREPANCY",
                label: single.discrepancyCode,
                href: `/discrepancies/${encodeURIComponent(single.discrepancyCode)}`,
                detail: `${single.discrepancyCategory.replaceAll("_", " ")} | ${single.stateName ?? "National"}`,
              },
            ],
            tableSpec:
              single.partyDifferences.length > 0
                ? {
                    title: `${single.discrepancyCode} Party Deltas`,
                    columns: ["Party", "Baseline", "Official INEC", "Signed Delta"],
                    rows: single.partyDifferences.map((d) => [
                      d.acronym,
                      d.citizenOrChildVotes ?? 0,
                      d.officialOrParentVotes ?? 0,
                      formatSignedDelta(d.delta),
                    ]),
                  }
                : null,
            chartSpec: null,
            followUpPrompts: [
              "Compare citizen evidence vs official INEC discrepancies",
              "Show national polling-unit coverage by geopolitical zone",
            ],
          };
        }
      }

      const items = await reconciliationRepo.listDiscrepancies({
        electionId,
        stateId: matchedState?.id,
        limit: 25,
      });

      return {
        status: "ANSWERED",
        toolUsed: "compare_citizen_vs_inec",
        executionMode: "DETERMINISTIC_SQL",
        answerText:
          items.length > 0
            ? `Found ${items.length} logged numerical discrepancy record(s)${
                matchedState ? ` in ${matchedState.name} State` : " nationwide"
              } between qualified citizen evidence and official INEC publications or across collation tiers. All figures are strictly factual and preserved for independent review.`
            : `Zero discrepancy records have been logged${
                matchedState ? ` in ${matchedState.name} State` : " nationwide"
              } yet. Discrepancy records are generated automatically once official INEC Form EC8A through EC8E publications are ingested and reconciled against corroborated citizen evidence.`,
        completenessDisclaimer: overview.completenessDisclaimer,
        citations:
          items.length > 0
            ? items.slice(0, 8).map((d) => ({
                kind: "DISCREPANCY" as const,
                label: d.discrepancyCode,
                href: `/discrepancies/${encodeURIComponent(d.discrepancyCode)}`,
                detail: `${d.comparisonLevel} | Max delta ${d.maxAbsolutePartyDelta}`,
              }))
            : [
                {
                  kind: "DISCREPANCY",
                  label: "Public Discrepancy Explorer",
                  href: "/discrepancies",
                  detail: "Multi-level deterministic reconciliation ledger",
                },
              ],
        tableSpec:
          items.length > 0
            ? {
                title: "Citizen vs Official INEC Discrepancy Ledger",
                columns: ["Code", "Tier", "Category", "State", "Max Delta", "Status"],
                rows: items.map((d) => [
                  d.discrepancyCode,
                  d.comparisonLevel,
                  d.discrepancyCategory,
                  d.stateName ?? "National",
                  d.maxAbsolutePartyDelta,
                  d.humanReviewStatus,
                ]),
              }
            : null,
        chartSpec: null,
        followUpPrompts: [
          "Show polling units with conflicting submissions",
          "List polling units with missing photo evidence",
          "Show national polling-unit coverage by geopolitical zone",
        ],
      };
    }

    // Tool 6: list_missing_evidence_pus
    const manualOnlyRows: Array<{
      pollingUnitId: string;
      puCode: string;
      puName: string;
      stateName: string;
      refNo: string;
      slug: string;
    }> = [];

    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      let q = admin
        .from("result_submissions")
        .select(
          "polling_unit_id, evidence_reference_no, public_share_slug, polling_units!inner(pu_code, name, state_id, states(name))"
        )
        .eq("method", "MANUAL_ONLY")
        .neq("status", "DRAFT")
        .order("server_received_at", { ascending: false })
        .limit(25);
      if (electionId) q = q.eq("election_id", electionId);
      if (matchedState) q = q.eq("polling_units.state_id", matchedState.id);
      const { data } = await q;

      for (const r of data ?? []) {
        const pu = Array.isArray(r.polling_units)
          ? r.polling_units[0]
          : r.polling_units;
        if (!pu) continue;
        const stObj = (pu as { states?: { name?: string } | Array<{ name?: string }> }).states;
        manualOnlyRows.push({
          pollingUnitId: r.polling_unit_id,
          puCode: (pu as { pu_code: string }).pu_code,
          puName: (pu as { name: string }).name,
          stateName:
            (Array.isArray(stObj) ? stObj[0]?.name : stObj?.name) ?? "Nigeria",
          refNo: r.evidence_reference_no,
          slug: r.public_share_slug,
        });
      }
    }

    return {
      status: "ANSWERED",
      toolUsed: "list_missing_evidence_pus",
      executionMode: "DETERMINISTIC_SQL",
      answerText:
        manualOnlyRows.length > 0
          ? `Found ${manualOnlyRows.length} confirmed manual-only submission(s) without an attached Form EC8A photograph${
              matchedState ? ` in ${matchedState.name} State` : " nationwide"
            }. Citizens at these polling units can upload supporting Form EC8A photos to strengthen corroboration.`
          : `Zero confirmed manual-only submissions without attached Form EC8A photographs were found${
              matchedState ? ` in ${matchedState.name} State` : " nationwide"
            }.`,
      completenessDisclaimer: overview.completenessDisclaimer,
      citations:
        manualOnlyRows.length > 0
          ? manualOnlyRows.slice(0, 8).map((r) => ({
              kind: "SUBMISSION" as const,
              label: `${r.refNo} (PU ${r.puCode})`,
              href: `/submissions/${encodeURIComponent(r.slug)}`,
              detail: `${r.stateName} | ${r.puName}`,
            }))
          : [
              {
                kind: "DASHBOARD",
                label: "Submit Form EC8A Evidence",
                href: "/submit",
                detail: "Upload Form EC8A photographs and manual tallies",
              },
            ],
      tableSpec:
        manualOnlyRows.length > 0
          ? {
              title: "Manual-Only Submissions Awaiting Supporting Form EC8A Photo",
              columns: ["Receipt Ref", "PU Code", "Polling Unit", "State"],
              rows: manualOnlyRows.map((r) => [
                r.refNo,
                r.puCode,
                r.puName,
                r.stateName,
              ]),
            }
          : null,
      chartSpec: null,
      followUpPrompts: [
        "Show national polling-unit coverage by geopolitical zone",
        "Compare citizen evidence vs official INEC discrepancies",
        "Show polling units with conflicting submissions",
      ],
    };
  },
};
