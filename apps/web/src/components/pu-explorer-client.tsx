"use client";

import { useMemo, useState } from "react";
import type {
  HydratedPollingUnit,
  LocalGovernment,
  NigerianState,
  Ward,
} from "@votetrace/shared";
import { normalizePuCode } from "@votetrace/shared";
import { MapPin, Search, ShieldCheck, X } from "lucide-react";

interface PuExplorerClientProps {
  states: NigerianState[];
  lgas: LocalGovernment[];
  wards: Ward[];
  pollingUnits: HydratedPollingUnit[];
  initialQuery?: string;
  initialStateId?: number;
}

export function PuExplorerClient({
  states,
  lgas,
  wards,
  pollingUnits,
  initialQuery = "",
  initialStateId,
}: PuExplorerClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedStateId, setSelectedStateId] = useState<number | "">(
    initialStateId ?? ""
  );
  const [selectedLgaId, setSelectedLgaId] = useState<number | "">("");
  const [selectedWardId, setSelectedWardId] = useState<number | "">("");
  const [selectedZone, setSelectedZone] = useState<string>("");

  const availableStates = useMemo(() => {
    if (!selectedZone) return states;
    return states.filter((s) => s.geopoliticalZone === selectedZone);
  }, [states, selectedZone]);

  const availableLgas = useMemo(() => {
    if (!selectedStateId) return lgas;
    return lgas.filter((l) => l.stateId === selectedStateId);
  }, [lgas, selectedStateId]);

  const availableWards = useMemo(() => {
    return wards.filter((w) => {
      if (selectedLgaId && w.localGovernmentId !== selectedLgaId) return false;
      if (selectedStateId && w.stateId !== selectedStateId) return false;
      return true;
    });
  }, [wards, selectedLgaId, selectedStateId]);

  const filteredPollingUnits = useMemo(() => {
    const trimmed = query.trim();
    const qLower = trimmed.toLowerCase();
    const normCode = trimmed ? normalizePuCode(trimmed) : "";

    return pollingUnits.filter((pu) => {
      if (selectedStateId && pu.stateId !== selectedStateId) return false;
      if (selectedLgaId && pu.localGovernmentId !== selectedLgaId) return false;
      if (selectedWardId && pu.wardId !== selectedWardId) return false;

      if (selectedZone) {
        const st = states.find((s) => s.id === pu.stateId);
        if (st?.geopoliticalZone !== selectedZone) return false;
      }

      if (!trimmed) return true;

      return (
        pu.puCode.includes(normCode) ||
        (pu.legacyPuCode?.toUpperCase().includes(trimmed.toUpperCase()) ??
          false) ||
        pu.name.toLowerCase().includes(qLower) ||
        pu.addressDescription.toLowerCase().includes(qLower) ||
        pu.wardName.toLowerCase().includes(qLower) ||
        pu.lgaName.toLowerCase().includes(qLower) ||
        pu.stateName.toLowerCase().includes(qLower)
      );
    });
  }, [
    pollingUnits,
    query,
    selectedStateId,
    selectedLgaId,
    selectedWardId,
    selectedZone,
    states,
  ]);

  const activeState = states.find((s) => s.id === selectedStateId);

  function resetFilters() {
    setQuery("");
    setSelectedZone("");
    setSelectedStateId("");
    setSelectedLgaId("");
    setSelectedWardId("");
  }

  return (
    <div className="space-y-8">
      {/* Filter & Search Console */}
      <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-vt-frame pb-5 sm:flex-row sm:items-center">
          <div>
            <span className="vt-mono-label text-vt-green">
              HIERARCHICAL GEOGRAPHY QUERY · NIGERIA → STATE → LGA → WARD → PU
            </span>
            <h2 className="mt-1 font-sans text-2xl font-bold text-vt-white">
              Search Polling Units & Delimitation Codes
            </h2>
          </div>
          {(query ||
            selectedZone ||
            selectedStateId ||
            selectedLgaId ||
            selectedWardId) && (
            <button
              type="button"
              onClick={resetFilters}
              className="vt-btn-secondary gap-2 self-start"
            >
              <X className="h-4 w-4" />
              CLEAR FILTERS
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-12">
          <div className="md:col-span-12">
            <label
              htmlFor="pu-search-input"
              className="vt-mono-label mb-2 block text-vt-secondary"
            >
              SEARCH BY OFFICIAL INEC CODE (E.G. 24-08-05-012 OR 24/08/05/001),
              POLLING UNIT NAME, WARD, OR LGA
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vt-secondary" />
              <input
                id="pu-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type '24-08-05-012', 'Falomo', 'Wuse', 'Kano Municipal', 'Rumuokwuta'..."
                className="vt-input w-full pl-10 font-mono text-sm"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="zone-select"
              className="vt-mono-label mb-2 block text-vt-secondary"
            >
              GEOPOLITICAL ZONE
            </label>
            <select
              id="zone-select"
              value={selectedZone}
              onChange={(e) => {
                setSelectedZone(e.target.value);
                setSelectedStateId("");
                setSelectedLgaId("");
                setSelectedWardId("");
              }}
              className="vt-input w-full"
            >
              <option value="">All 6 Zones (National)</option>
              <option value="North Central">North Central</option>
              <option value="North East">North East</option>
              <option value="North West">North West</option>
              <option value="South East">South East</option>
              <option value="South South">South South</option>
              <option value="South West">South West</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="state-select"
              className="vt-mono-label mb-2 block text-vt-secondary"
            >
              STATE / FCT ({availableStates.length})
            </label>
            <select
              id="state-select"
              value={selectedStateId}
              onChange={(e) => {
                setSelectedStateId(
                  e.target.value ? Number(e.target.value) : ""
                );
                setSelectedLgaId("");
                setSelectedWardId("");
              }}
              className="vt-input w-full"
            >
              <option value="">All States + FCT</option>
              {availableStates.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.inecCode}] {s.name} ({s.officialPuCount.toLocaleString()}{" "}
                  PUs)
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="lga-select"
              className="vt-mono-label mb-2 block text-vt-secondary"
            >
              LOCAL GOVERNMENT AREA
            </label>
            <select
              id="lga-select"
              value={selectedLgaId}
              onChange={(e) => {
                setSelectedLgaId(e.target.value ? Number(e.target.value) : "");
                setSelectedWardId("");
              }}
              className="vt-input w-full"
            >
              <option value="">All Indexed LGAs</option>
              {availableLgas.map((l) => (
                <option key={l.id} value={l.id}>
                  [{l.inecCode}] {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="ward-select"
              className="vt-mono-label mb-2 block text-vt-secondary"
            >
              REGISTRATION AREA / WARD
            </label>
            <select
              id="ward-select"
              value={selectedWardId}
              onChange={(e) =>
                setSelectedWardId(e.target.value ? Number(e.target.value) : "")
              }
              className="vt-input w-full"
            >
              <option value="">All Indexed Wards</option>
              {availableWards.map((w) => (
                <option key={w.id} value={w.id}>
                  [{w.inecCode}] {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeState && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-tile bg-vt-flag px-5 py-4 text-vt-white">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-vt-hover">
                STATE ELECTORAL SUMMARY · INEC CODE {activeState.inecCode}
              </p>
              <p className="mt-0.5 font-sans text-xl font-bold">
                {activeState.name} ({activeState.geopoliticalZone} · Capital:{" "}
                {activeState.capital})
              </p>
            </div>
            <div className="flex flex-wrap gap-6 font-mono text-xs uppercase tracking-[1.4px] tabular-nums">
              <div>
                <span className="block text-vt-hover">OFFICIAL LGAS</span>
                <span className="text-base font-bold">
                  {activeState.officialLgaCount}
                </span>
              </div>
              <div>
                <span className="block text-vt-hover">OFFICIAL WARDS</span>
                <span className="text-base font-bold">
                  {activeState.officialWardCount.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="block text-vt-hover">OFFICIAL PUS</span>
                <span className="text-base font-bold">
                  {activeState.officialPuCount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Indexed Polling-Unit Records */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <p className="vt-mono-label text-vt-secondary">
            SHOWING {filteredPollingUnits.length} INDEXED SAMPLE POLLING-UNIT
            RECORDS (PHASE 1 SEED ADAPTER)
          </p>
          <a
            href={`/api/v1/polling-units/search?q=${encodeURIComponent(query)}`}
            target="_blank"
            rel="noreferrer"
            className="vt-link font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-green"
          >
            VIEW RAW /API/V1 JSON →
          </a>
        </div>

        {filteredPollingUnits.length === 0 ? (
          <div className="rounded-tile border border-vt-frame bg-vt-slate/50 p-8 text-center">
            <p className="font-sans text-lg font-bold text-vt-white">
              No matching sample polling units in the local Phase 1 seed subset.
            </p>
            <p className="mt-2 font-sans text-sm text-vt-secondary">
              All 37 State-level INEC totals (176,846 Polling Units) are loaded
              below; full ward-by-ward bulk ingestion runs automatically once
              Supabase PostgreSQL is connected.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredPollingUnits.map((pu) => (
              <article
                key={pu.id}
                className="flex flex-col justify-between rounded-tile border border-vt-white bg-vt-canvas p-6 transition-colors duration-150 hover:border-vt-green"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-ledger bg-vt-green px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-[1.6px] text-vt-black tabular-nums">
                      PU {pu.puCode}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary tabular-nums">
                      LEGACY: {pu.legacyPuCode}
                    </span>
                  </div>

                  <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-vt-green">
                    {pu.stateName} → {pu.lgaName} → {pu.wardName}
                  </p>

                  <h3 className="mt-1.5 font-sans text-xl font-bold leading-tight text-vt-white">
                    {pu.name}
                  </h3>

                  <p className="mt-2 flex items-start gap-1.5 font-sans text-sm text-vt-muted">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
                    <span>{pu.addressDescription}</span>
                  </p>
                </div>

                <div className="mt-5 border-t border-vt-frame pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary tabular-nums">
                    <span>
                      REGISTERED VOTERS:{" "}
                      <strong className="text-vt-white">
                        {pu.registeredVoters.toLocaleString()}
                      </strong>
                    </span>
                    {pu.latitude && pu.longitude && (
                      <span>
                        GEO: {pu.latitude.toFixed(4)}°N,{" "}
                        {pu.longitude.toFixed(4)}°E
                      </span>
                    )}
                  </div>

                  {pu.historicalBoundaryNotes &&
                    pu.historicalBoundaryNotes.length > 0 && (
                      <p className="mt-2.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[1.2px] text-vt-hover">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>{pu.historicalBoundaryNotes[0]}</span>
                      </p>
                    )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
