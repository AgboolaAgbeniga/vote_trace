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
};
