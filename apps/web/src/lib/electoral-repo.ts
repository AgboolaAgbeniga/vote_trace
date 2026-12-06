import fs from "node:fs";
import path from "node:path";
import {
  buildFormTemplate,
  type Candidacy,
  type Candidate,
  type Constituency,
  type Election,
  type ElectionCategory,
  type HydratedCandidacy,
  type HydratedPollingUnit,
  type LocalGovernment,
  type NationalElectoralSummary,
  type NigerianState,
  normalizePuCode,
  type PoliticalParty,
  type PollingUnit,
  type Ward,
} from "@votetrace/shared";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "./supabase-server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function hydrateSupabasePuRow(row: {
  id: string;
  state_id: number;
  local_government_id: number;
  ward_id: number;
  pu_code: string;
  legacy_pu_code?: string | null;
  name: string;
  address_description?: string | null;
  registered_voters?: number | null;
  is_active?: boolean | null;
  historical_boundary_notes?: unknown;
  states?: { name?: string } | Array<{ name?: string }> | null;
  local_governments?: { name?: string } | Array<{ name?: string }> | null;
  wards?: { name?: string } | Array<{ name?: string }> | null;
}): HydratedPollingUnit {
  const unwrap = (v?: { name?: string } | Array<{ name?: string }> | null) =>
    Array.isArray(v) ? v[0]?.name : v?.name;

  return {
    id: row.id,
    stateId: row.state_id,
    localGovernmentId: row.local_government_id,
    wardId: row.ward_id,
    puCode: row.pu_code,
    legacyPuCode: row.legacy_pu_code ?? undefined,
    name: row.name,
    addressDescription: row.address_description ?? row.name,
    registeredVoters: row.registered_voters ?? 0,
    isActive: row.is_active ?? true,
    historicalBoundaryNotes: Array.isArray(row.historical_boundary_notes)
      ? (row.historical_boundary_notes as string[])
      : [],
    stateName: unwrap(row.states) ?? "Unknown State",
    lgaName: unwrap(row.local_governments) ?? "Unknown LGA",
    wardName: unwrap(row.wards) ?? "Unknown Ward",
  };
}

interface RawSeedFile {
  metadata: {
    datasetVersion: string;
    sourceAuthority: string;
    supabaseStatus: string;
    nationalSummary: NationalElectoralSummary;
  };
  states: NigerianState[];
  constituencies: Constituency[];
  localGovernments: LocalGovernment[];
  wards: Ward[];
  pollingUnits: PollingUnit[];
  politicalParties: PoliticalParty[];
  elections: Array<Omit<Election, "formTemplateSchema">>;
  candidates: Candidate[];
  candidacies: Candidacy[];
}

let cachedSeed: RawSeedFile | null = null;

function resolveSeedPath(): string {
  const candidates = [
    path.resolve(process.cwd(), "../../packages/db/seed/nigeria-electoral-seed.json"),
    path.resolve(process.cwd(), "packages/db/seed/nigeria-electoral-seed.json"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(
    `Could not locate nigeria-electoral-seed.json from cwd=${process.cwd()}`
  );
}

function loadSeed(): RawSeedFile {
  if (!cachedSeed) {
    const raw = fs.readFileSync(resolveSeedPath(), "utf-8");
    cachedSeed = JSON.parse(raw) as RawSeedFile;
  }
  return cachedSeed;
}

const COLOR_BAND_BY_CATEGORY: Record<ElectionCategory, string> = {
  PRESIDENTIAL: "Pink / Red Top Header Band (Form EC8A)",
  SENATORIAL: " Peach / Tan Band (Form EC8A(I))",
  HOUSE_OF_REPS: "Green Header Band (Form EC8A(II))",
  GOVERNORSHIP: "Blue Header Band (Form EC8A)",
  STATE_HOUSE_OF_ASSEMBLY: "Purple / Lilac Band (Form EC8A(I))",
};

/**
 * Decoupled Phase 1 Electoral Repository.
 * Currently backed by the validated local INEC seed JSON; switches cleanly to
 * Supabase PostgreSQL once NEXT_PUBLIC_SUPABASE_URL & keys are provisioned.
 */
export const electoralRepo = {
  getMetadata() {
    const seed = loadSeed();
    return {
      ...seed.metadata,
      activeProvider: process.env.NEXT_PUBLIC_SUPABASE_URL
        ? "SUPABASE_POSTGRES"
        : "LOCAL_INEC_SEED_ADAPTER",
    };
  },

  getStates(zone?: string): NigerianState[] {
    const { states } = loadSeed();
    if (!zone) return states;
    return states.filter(
      (s) => s.geopoliticalZone.toLowerCase() === zone.toLowerCase()
    );
  },

  getStateById(stateId: number): NigerianState | undefined {
    return loadSeed().states.find((s) => s.id === stateId);
  },

  getLocalGovernments(stateId?: number): LocalGovernment[] {
    const { localGovernments } = loadSeed();
    if (!stateId) return localGovernments;
    return localGovernments.filter((l) => l.stateId === stateId);
  },

  getWards(lgaId?: number, stateId?: number): Ward[] {
    const { wards } = loadSeed();
    return wards.filter((w) => {
      if (lgaId && w.localGovernmentId !== lgaId) return false;
      if (stateId && w.stateId !== stateId) return false;
      return true;
    });
  },

  getPollingUnits(filters?: {
    wardId?: number;
    lgaId?: number;
    stateId?: number;
  }): HydratedPollingUnit[] {
    const seed = loadSeed();
    const stateMap = new Map(seed.states.map((s) => [s.id, s.name]));
    const lgaMap = new Map(seed.localGovernments.map((l) => [l.id, l.name]));
    const wardMap = new Map(seed.wards.map((w) => [w.id, w.name]));

    return seed.pollingUnits
      .filter((pu) => {
        if (filters?.wardId && pu.wardId !== filters.wardId) return false;
        if (filters?.lgaId && pu.localGovernmentId !== filters.lgaId)
          return false;
        if (filters?.stateId && pu.stateId !== filters.stateId) return false;
        return true;
      })
      .map((pu) => ({
        ...pu,
        stateName: stateMap.get(pu.stateId) ?? "Unknown State",
        lgaName: lgaMap.get(pu.localGovernmentId) ?? "Unknown LGA",
        wardName: wardMap.get(pu.wardId) ?? "Unknown Ward",
      }));
  },

  searchPollingUnits(
    query: string,
    filters?: { stateId?: number; lgaId?: number; wardId?: number }
  ): HydratedPollingUnit[] {
    const all = this.getPollingUnits(filters);
    const trimmed = query.trim();
    if (!trimmed) return all;

    const qLower = trimmed.toLowerCase();
    const normalizedCandidateCode = trimmed.replace(/[\/\.\s_]+/g, "-").toUpperCase();

    return all.filter((pu) => {
      const codeMatch =
        pu.puCode.includes(normalizedCandidateCode) ||
        normalizePuCode(pu.puCode) === normalizedCandidateCode ||
        (pu.legacyPuCode?.toUpperCase().includes(trimmed.toUpperCase()) ?? false);

      return (
        codeMatch ||
        pu.name.toLowerCase().includes(qLower) ||
        pu.addressDescription.toLowerCase().includes(qLower) ||
        pu.wardName.toLowerCase().includes(qLower) ||
        pu.lgaName.toLowerCase().includes(qLower) ||
        pu.stateName.toLowerCase().includes(qLower)
      );
    });
  },

  getPoliticalParties(search?: string): PoliticalParty[] {
    const { politicalParties } = loadSeed();
    if (!search?.trim()) return politicalParties;
    const q = search.trim().toLowerCase();
    return politicalParties.filter(
      (p) =>
        p.acronym.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q)
    );
  },

  getElections(filters?: {
    year?: number;
    category?: ElectionCategory;
    stateId?: number;
  }): Election[] {
    const { elections } = loadSeed();
    return elections
      .filter((e) => {
        if (filters?.year && e.electionYear !== filters.year) return false;
        if (filters?.category && e.category !== filters.category) return false;
        if (filters?.stateId && e.stateId !== filters.stateId) return false;
        return true;
      })
      .map((e) => ({
        ...e,
        formTemplateSchema: buildFormTemplate(
          e.category,
          e.officialFormCode,
          COLOR_BAND_BY_CATEGORY[e.category]
        ),
      }));
  },

  getElectionById(id: string): Election | undefined {
    return this.getElections().find((e) => e.id === id);
  },

  /**
   * Phase 3.1 / API Spec Rule:
   * Do NOT assume all political parties participate in every election category or constituency.
   * Return strictly the parties with active published candidacies in this election.
   */
  getParticipatingPartiesForElection(electionId: string): PoliticalParty[] {
    const seed = loadSeed();
    const activePartyIds = new Set(
      seed.candidacies
        .filter((c) => c.electionId === electionId && c.isCurrent)
        .map((c) => c.politicalPartyId)
    );
    return seed.politicalParties.filter((p) => activePartyIds.has(p.id));
  },

  getCandidacies(filters?: {
    electionId?: string;
    category?: ElectionCategory;
    partyId?: number;
    stateId?: number;
    includeHistory?: boolean;
    query?: string;
  }): HydratedCandidacy[] {
    const seed = loadSeed();
    const candidateMap = new Map(seed.candidates.map((c) => [c.id, c]));
    const partyMap = new Map(seed.politicalParties.map((p) => [p.id, p]));
    const electionMap = new Map(seed.elections.map((e) => [e.id, e]));
    const stateMap = new Map(seed.states.map((s) => [s.id, s.name]));
    const constMap = new Map(seed.constituencies.map((c) => [c.id, c.name]));

    const q = filters?.query?.trim().toLowerCase();

    return seed.candidacies
      .filter((cy) => {
        if (!filters?.includeHistory && !cy.isCurrent) return false;
        if (filters?.electionId && cy.electionId !== filters.electionId)
          return false;
        if (filters?.partyId && cy.politicalPartyId !== filters.partyId)
          return false;

        const elec = electionMap.get(cy.electionId);
        if (!elec) return false;
        if (filters?.category && elec.category !== filters.category)
          return false;
        if (filters?.stateId && elec.stateId !== filters.stateId) return false;

        if (q) {
          const cand = candidateMap.get(cy.candidateId);
          const party = partyMap.get(cy.politicalPartyId);
          const hay = `${cand?.fullName ?? ""} ${party?.acronym ?? ""} ${
            party?.name ?? ""
          } ${cy.positionTitle} ${elec.title}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((cy) => {
        const candidate = candidateMap.get(cy.candidateId)!;
        const runningMate = cy.deputyOrRunningMateId
          ? candidateMap.get(cy.deputyOrRunningMateId)
          : undefined;
        const party = partyMap.get(cy.politicalPartyId)!;
        const elec = electionMap.get(cy.electionId)!;

        return {
          ...cy,
          candidate,
          runningMate,
          party,
          electionTitle: elec.title,
          electionCategory: elec.category,
          stateName: elec.stateId ? stateMap.get(elec.stateId) : "National (All 36 States + FCT)",
          constituencyName: elec.constituencyId
            ? constMap.get(elec.constituencyId)
            : undefined,
        };
      });
  },

  /**
   * Live Supabase PostgreSQL Geography Queries (37 States, 774 LGAs, 8,809 Wards, 176,846 PUs).
   * Falls back seamlessly to the local INEC seed JSON when Supabase is not configured.
   */
  async getStatesLive(zone?: string): Promise<NigerianState[]> {
    if (isSupabaseServiceRoleConfigured()) {
      try {
        const admin = createSupabaseAdminClient();
        let query = admin
          .from("states")
          .select(
            "id, inec_code, name, capital, geopolitical_zone, official_lga_count, official_ward_count, official_pu_count"
          )
          .order("id", { ascending: true });
        if (zone) {
          query = query.ilike("geopolitical_zone", zone);
        }
        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return data.map((s) => ({
            id: s.id,
            inecCode: s.inec_code,
            name: s.name,
            capital: s.capital,
            geopoliticalZone: s.geopolitical_zone,
            officialLgaCount: s.official_lga_count,
            officialWardCount: s.official_ward_count,
            officialPuCount: s.official_pu_count,
          }));
        }
      } catch {
        // Fallback to local seed
      }
    }
    return this.getStates(zone);
  },

  async getLocalGovernmentsLive(stateId?: number): Promise<LocalGovernment[]> {
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      let query = admin
        .from("local_governments")
        .select(
          "id, state_id, inec_code, name, official_ward_count, official_pu_count"
        )
        .order("name", { ascending: true })
        .limit(800);
      if (stateId) {
        query = query.eq("state_id", stateId);
      }
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []).map((l) => ({
        id: l.id,
        stateId: l.state_id,
        inecCode: l.inec_code,
        name: l.name,
        officialWardCount: l.official_ward_count ?? 0,
        officialPuCount: l.official_pu_count ?? 0,
      }));
    }
    return [];
  },

  async getWardsLive(lgaId?: number, stateId?: number): Promise<Ward[]> {
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      let query = admin
        .from("wards")
        .select(
          "id, local_government_id, senatorial_constituency_id, federal_constituency_id, state_constituency_id, inec_code, name, local_governments!inner(state_id)"
        )
        .order("name", { ascending: true })
        .limit(500);
      if (lgaId) {
        query = query.eq("local_government_id", lgaId);
      } else if (stateId) {
        query = query.eq("local_governments.state_id", stateId);
      }
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []).map((w) => {
        const lg = Array.isArray(w.local_governments)
          ? w.local_governments[0]
          : w.local_governments;
        return {
          id: w.id,
          localGovernmentId: w.local_government_id,
          stateId: (lg as { state_id?: number } | null)?.state_id ?? stateId ?? 0,
          senatorialConstituencyId: w.senatorial_constituency_id ?? undefined,
          federalConstituencyId: w.federal_constituency_id ?? undefined,
          stateConstituencyId: w.state_constituency_id ?? undefined,
          inecCode: w.inec_code,
          name: w.name,
          officialPuCount: 0,
        };
      });
    }
    return [];
  },

  async getPollingUnitsLive(filters?: {
    wardId?: number;
    lgaId?: number;
    stateId?: number;
    limit?: number;
  }): Promise<HydratedPollingUnit[]> {
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      const maxRows = filters?.limit ?? (filters?.wardId ? 250 : 100);
      let query = admin
        .from("polling_units")
        .select(
          "id, state_id, local_government_id, ward_id, pu_code, legacy_pu_code, name, address_description, registered_voters, is_active, historical_boundary_notes, states(name), local_governments(name), wards(name)"
        )
        .order("pu_code", { ascending: true })
        .limit(maxRows);
      if (filters?.wardId) query = query.eq("ward_id", filters.wardId);
      if (filters?.lgaId) query = query.eq("local_government_id", filters.lgaId);
      if (filters?.stateId) query = query.eq("state_id", filters.stateId);

      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []).map(hydrateSupabasePuRow);
    }
    return [];
  },

  async searchPollingUnitsLive(
    queryText: string,
    filters?: { stateId?: number; lgaId?: number; wardId?: number; limit?: number }
  ): Promise<HydratedPollingUnit[]> {
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      const trimmed = queryText.trim();
      const maxRows = filters?.limit ?? 60;
      let query = admin
        .from("polling_units")
        .select(
          "id, state_id, local_government_id, ward_id, pu_code, legacy_pu_code, name, address_description, registered_voters, is_active, historical_boundary_notes, states(name), local_governments(name), wards(name)"
        )
        .order("pu_code", { ascending: true })
        .limit(maxRows);

      if (filters?.wardId) query = query.eq("ward_id", filters.wardId);
      if (filters?.lgaId) query = query.eq("local_government_id", filters.lgaId);
      if (filters?.stateId) query = query.eq("state_id", filters.stateId);

      if (trimmed) {
        const safeQ = trimmed.replace(/[,()%]/g, " ").trim();
        const codePattern = safeQ.replace(/[\/\.\s_]+/g, "-").toUpperCase();
        query = query.or(
          `pu_code.ilike.%${codePattern}%,legacy_pu_code.ilike.%${safeQ}%,name.ilike.%${safeQ}%,address_description.ilike.%${safeQ}%`
        );
      }

      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []).map(hydrateSupabasePuRow);
    }
    return [];
  },

  async getPollingUnitByIdOrCodeLive(
    idOrCode: string
  ): Promise<HydratedPollingUnit | undefined> {
    if (isSupabaseServiceRoleConfigured()) {
      try {
        const admin = createSupabaseAdminClient();
        const base = admin
          .from("polling_units")
          .select(
            "id, state_id, local_government_id, ward_id, pu_code, legacy_pu_code, name, address_description, registered_voters, is_active, historical_boundary_notes, states(name), local_governments(name), wards(name)"
          );
        const { data, error } = UUID_REGEX.test(idOrCode)
          ? await base.eq("id", idOrCode).maybeSingle()
          : await base
              .eq("pu_code", idOrCode.replace(/[\/\.\s_]+/g, "-").toUpperCase())
              .maybeSingle();

        if (!error && data) {
          return hydrateSupabasePuRow(data);
        }
      } catch {
        // Fallback to local seed
      }
    }
    return this.getPollingUnits().find(
      (p) => p.id === idOrCode || p.puCode === idOrCode
    );
  },

  /**
   * Returns only the elections applicable to a given Polling Unit:
   * Presidential (national) + the PU's State Governorship (if scheduled) +
   * its Ward's Senatorial, House of Reps, and State Assembly constituencies.
   */
  async getElectionsForPollingUnitLive(
    pollingUnitIdOrCode: string
  ): Promise<Election[]> {
    const pu = await this.getPollingUnitByIdOrCodeLive(pollingUnitIdOrCode);
    if (!pu) return this.getElectionsLive();

    const allElections = await this.getElectionsLive();
    let constituencyIds = new Set<number>();

    if (isSupabaseServiceRoleConfigured()) {
      try {
        const admin = createSupabaseAdminClient();
        const { data: wardRow } = await admin
          .from("wards")
          .select(
            "senatorial_constituency_id, federal_constituency_id, state_constituency_id"
          )
          .eq("id", pu.wardId)
          .maybeSingle();

        if (wardRow) {
          for (const cid of [
            wardRow.senatorial_constituency_id,
            wardRow.federal_constituency_id,
            wardRow.state_constituency_id,
          ]) {
            if (typeof cid === "number") constituencyIds.add(cid);
          }
        }
      } catch {
        // Fallback to seed ward
      }
    }

    if (constituencyIds.size === 0) {
      const seedWard = loadSeed().wards.find((w) => w.id === pu.wardId);
      if (seedWard) {
        for (const cid of [
          seedWard.senatorialConstituencyId,
          seedWard.federalConstituencyId,
          seedWard.stateConstituencyId,
        ]) {
          if (typeof cid === "number") constituencyIds.add(cid);
        }
      }
    }

    let electionsPool: Election[] = allElections.filter(
      (e) => e.status !== ("ARCHIVED_UMBRELLA" as Election["status"])
    );

    if (isSupabaseServiceRoleConfigured()) {
      const { data: stateElections, error: elecErr } = await createSupabaseAdminClient()
        .from("elections")
        .select(
          "id, election_year, category, title, state_id, constituency_id, election_date, official_form_code, status"
        )
        .neq("status", "ARCHIVED_UMBRELLA")
        .or(`state_id.is.null,state_id.eq.${pu.stateId}`)
        .order("election_year", { ascending: false })
        .order("title", { ascending: true })
        .limit(200);

      if (!elecErr && stateElections && stateElections.length > 0) {
        electionsPool = stateElections.map((e) => {
          const cat = e.category as ElectionCategory;
          return {
            id: e.id,
            electionYear: e.election_year,
            category: cat,
            title: e.title,
            stateId: e.state_id ?? undefined,
            constituencyId: e.constituency_id ?? undefined,
            electionDate: e.election_date,
            officialFormCode: e.official_form_code,
            status: e.status as Election["status"],
            formTemplateSchema: buildFormTemplate(
              cat,
              e.official_form_code,
              COLOR_BAND_BY_CATEGORY[cat]
            ),
          };
        });
      }
    }

    return electionsPool.filter((e) => {
      if (e.category === "PRESIDENTIAL") return true;
      if (e.category === "GOVERNORSHIP") return e.stateId === pu.stateId;
      if (e.constituencyId && constituencyIds.size > 0) {
        return constituencyIds.has(e.constituencyId);
      }
      return e.stateId === pu.stateId;
    });
  },

  async getElectionsLive(filters?: {
    year?: number;
    category?: ElectionCategory;
    stateId?: number;
  }): Promise<Election[]> {
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    let query = admin
      .from("elections")
      .select(
        "id, election_year, category, title, state_id, constituency_id, election_date, official_form_code, status"
      )
      .neq("status", "ARCHIVED_UMBRELLA")
      .order("election_year", { ascending: false })
      .order("title", { ascending: true })
      .limit(1600);
    if (filters?.year) query = query.eq("election_year", filters.year);
    if (filters?.category) query = query.eq("category", filters.category);
    if (filters?.stateId) query = query.eq("state_id", filters.stateId);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map((e) => {
      const cat = e.category as ElectionCategory;
      return {
        id: e.id,
        electionYear: e.election_year,
        category: cat,
        title: e.title,
        stateId: e.state_id ?? undefined,
        constituencyId: e.constituency_id ?? undefined,
        electionDate: e.election_date,
        officialFormCode: e.official_form_code,
        status: e.status as Election["status"],
        formTemplateSchema: buildFormTemplate(
          cat,
          e.official_form_code,
          COLOR_BAND_BY_CATEGORY[cat]
        ),
      };
    });
  },

  async getPoliticalPartiesLive(search?: string): Promise<PoliticalParty[]> {
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    let query = admin
      .from("political_parties")
      .select("id, acronym, name, registration_status, official_website, registration_info")
      .order("acronym", { ascending: true });
    if (search?.trim()) {
      const safe = search.trim().replace(/[,()%]/g, " ");
      query = query.or(`acronym.ilike.%${safe}%,name.ilike.%${safe}%`);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map((p) => {
      const info = (p.registration_info ?? {}) as {
        foundedYear?: number;
        headquarters?: string;
        historicalNotes?: string;
      };
      return {
        id: p.id,
        acronym: p.acronym,
        name: p.name,
        registrationStatus: p.registration_status as PoliticalParty["registrationStatus"],
        officialWebsite: p.official_website ?? undefined,
        foundedYear: info.foundedYear,
        headquarters: info.headquarters,
        historicalNotes: info.historicalNotes,
      };
    });
  },

  async getCandidaciesLive(filters?: {
    electionId?: string;
    category?: ElectionCategory;
    partyId?: number;
    stateId?: number;
    includeHistory?: boolean;
    query?: string;
    limit?: number;
  }): Promise<HydratedCandidacy[]> {
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    let query = admin
      .from("candidacies")
      .select(
        `id, election_id, political_party_id, candidate_id, deputy_or_running_mate_id,
         position_title, version_number, is_current, candidacy_status,
         source_document_url, publication_date, superseded_by_id, change_reason,
         candidates!candidacies_candidate_id_fkey(id, full_name, educational_qualifications),
         running_mate:candidates!candidacies_deputy_or_running_mate_id_fkey(id, full_name, educational_qualifications),
         political_parties(id, acronym, name, registration_status),
         elections(id, title, category, state_id, constituency_id, states(name), constituencies(name))`
      )
      .order("publication_date", { ascending: false })
      .limit(filters?.limit ?? 150);

    if (!filters?.includeHistory) {
      query = query.eq("is_current", true);
    }
    if (filters?.electionId) {
      query = query.eq("election_id", filters.electionId);
    }
    if (filters?.partyId) {
      query = query.eq("political_party_id", filters.partyId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    const q = filters?.query?.trim().toLowerCase();
    const hydrated: HydratedCandidacy[] = [];
    for (const row of data ?? []) {
      const cand = Array.isArray(row.candidates)
        ? row.candidates[0]
        : row.candidates;
      const rm = Array.isArray(row.running_mate)
        ? row.running_mate[0]
        : row.running_mate;
      const party = Array.isArray(row.political_parties)
        ? row.political_parties[0]
        : row.political_parties;
      const elec = Array.isArray(row.elections)
        ? row.elections[0]
        : row.elections;
      if (!cand || !party || !elec) continue;
      if (filters?.category && elec.category !== filters.category) continue;
      if (filters?.stateId && elec.state_id !== filters.stateId) continue;
      if (q) {
        const hay = `${cand.full_name} ${rm?.full_name ?? ""} ${party.acronym} ${party.name} ${row.position_title} ${elec.title}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      const st = Array.isArray(elec.states) ? elec.states[0] : elec.states;
      const con = Array.isArray(elec.constituencies)
        ? elec.constituencies[0]
        : elec.constituencies;

      hydrated.push({
        id: row.id,
        electionId: row.election_id,
        politicalPartyId: row.political_party_id,
        candidateId: row.candidate_id,
        deputyOrRunningMateId: row.deputy_or_running_mate_id ?? undefined,
        positionTitle: row.position_title,
        versionNumber: row.version_number,
        isCurrent: row.is_current,
        candidacyStatus: row.candidacy_status as HydratedCandidacy["candidacyStatus"],
        sourceDocumentUrl: row.source_document_url,
        publicationDate: row.publication_date,
        supersededById: row.superseded_by_id ?? undefined,
        changeReason: row.change_reason ?? undefined,
        candidate: {
          id: cand.id,
          fullName: cand.full_name,
          qualifications: Array.isArray(cand.educational_qualifications)
            ? (cand.educational_qualifications as string[])
            : [],
        },
        runningMate: rm
          ? {
              id: rm.id,
              fullName: rm.full_name,
              qualifications: Array.isArray(rm.educational_qualifications)
                ? (rm.educational_qualifications as string[])
                : [],
            }
          : undefined,
        party: {
          id: party.id,
          acronym: party.acronym,
          name: party.name,
          registrationStatus: party.registration_status as PoliticalParty["registrationStatus"],
        },
        electionTitle: elec.title,
        electionCategory: elec.category as ElectionCategory,
        stateName:
          (st as { name?: string } | null)?.name ??
          "National (All 36 States + FCT)",
        constituencyName: (con as { name?: string } | null)?.name,
      });
    }
    return hydrated;
  },

  /**
   * Returns strictly the political parties with active current candidacies
   * for each requested live election ID (1 batched Supabase query).
   */
  async getParticipatingPartiesByElectionIdsLive(
    electionIds: string[]
  ): Promise<Record<string, PoliticalParty[]>> {
    const result: Record<string, PoliticalParty[]> = {};
    for (const id of electionIds) result[id] = [];
    if (!isSupabaseServiceRoleConfigured() || electionIds.length === 0) {
      return result;
    }

    const admin = createSupabaseAdminClient();
    const allParties = await this.getPoliticalPartiesLive();
    const partyById = new Map(allParties.map((p) => [p.id, p]));
    const partyIdsByElec = new Map<string, Set<number>>();

    // Paginate in 1,000-row slices to bypass PostgREST's default 1,000-row max-rows cap
    const pageSize = 1000;
    for (let offset = 0; offset < 25000; offset += pageSize) {
      const { data: cyRows, error } = await admin
        .from("candidacies")
        .select("election_id, political_party_id")
        .in("election_id", electionIds)
        .eq("is_current", true)
        .range(offset, offset + pageSize - 1);

      if (error || !cyRows || cyRows.length === 0) break;
      for (const r of cyRows) {
        const set = partyIdsByElec.get(r.election_id) ?? new Set<number>();
        set.add(r.political_party_id);
        partyIdsByElec.set(r.election_id, set);
      }
      if (cyRows.length < pageSize) break;
    }

    for (const [eid, idSet] of partyIdsByElec.entries()) {
      result[eid] = [...idSet]
        .map((pid) => partyById.get(pid))
        .filter((p): p is PoliticalParty => Boolean(p))
        .sort((a, b) => a.acronym.localeCompare(b.acronym));
    }

    return result;
  },

  async getElectionByIdLive(id: string): Promise<Election | undefined> {
    if (!isSupabaseServiceRoleConfigured() || !UUID_REGEX.test(id)) {
      return undefined;
    }
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("elections")
      .select(
        "id, election_year, category, title, state_id, constituency_id, election_date, official_form_code, status"
      )
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return undefined;
    const cat = data.category as ElectionCategory;
    return {
      id: data.id,
      electionYear: data.election_year,
      category: cat,
      title: data.title,
      stateId: data.state_id ?? undefined,
      constituencyId: data.constituency_id ?? undefined,
      electionDate: data.election_date,
      officialFormCode: data.official_form_code,
      status: data.status as Election["status"],
      formTemplateSchema: buildFormTemplate(
        cat,
        data.official_form_code,
        COLOR_BAND_BY_CATEGORY[cat]
      ),
    };
  },
};
