"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  tf,
  type HydratedPollingUnit,
  type LocalGovernment,
  type NigerianState,
  type Ward,
} from "@votetrace/shared";
import { ArrowRight, Camera, MapPin, Search, ShieldCheck, X } from "lucide-react";
import { useCascadingGeography } from "@/lib/use-cascading-geography";
import { useLocale } from "@/lib/locale-context";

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
  const { t } = useLocale();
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

  const { availableLgas, availableWards, availablePus } = useCascadingGeography({
    stateId: selectedStateId,
    lgaId: selectedLgaId,
    wardId: selectedWardId,
    searchQuery: query,
    initialLgas: lgas,
    initialWards: wards,
    initialPollingUnits: pollingUnits,
  });

  const filteredPollingUnits = useMemo(() => {
    if (!selectedZone) return availablePus;
    return availablePus.filter((pu) => {
      const st = states.find((s) => s.id === pu.stateId);
      return st?.geopoliticalZone === selectedZone;
    });
  }, [availablePus, selectedZone, states]);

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
              {t.pollingUnitsEyebrow}
            </span>
            <h2 className="mt-1 font-sans text-2xl font-bold text-vt-white">
              {t.puSearchTitle}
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
              {t.commonClearFilters}
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-12">
          <div className="md:col-span-12">
            <label
              htmlFor="pu-search-input"
              className="vt-mono-label mb-2 block text-vt-secondary"
            >
              {t.puSearchLabel}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vt-secondary" />
              <input
                id="pu-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.puSearchPlaceholder}
                className="vt-input w-full pl-10 font-mono text-base sm:text-sm"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="zone-select"
              className="vt-mono-label mb-2 block text-vt-secondary"
            >
              {t.puZoneLabel}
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
              <option value="">{t.puZoneAll}</option>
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
              {t.puStateLabel} ({availableStates.length})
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
              <option value="">{t.puStateAll}</option>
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
              {t.puLgaLabel}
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
              <option value="">{t.puLgaAll}</option>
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
              {t.puWardLabel}
            </label>
            <select
              id="ward-select"
              value={selectedWardId}
              onChange={(e) =>
                setSelectedWardId(e.target.value ? Number(e.target.value) : "")
              }
              className="vt-input w-full"
            >
              <option value="">{t.puWardAll}</option>
              {availableWards.map((w) => (
                <option key={w.id} value={w.id}>
                  [{w.inecCode}] {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeState && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-tile bg-vt-flag px-5 py-4 text-white">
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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="vt-mono-label text-vt-secondary">
            {tf(t.puCountBanner, {
              showing: filteredPollingUnits.length,
              total: availablePus.length.toLocaleString(),
            })}
          </p>
          <a
            href={`/api/v1/polling-units/search?q=${encodeURIComponent(query)}`}
            target="_blank"
            rel="noreferrer"
            className="vt-link font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-green"
          >
            {t.apiOpenJson} →
          </a>
        </div>

        {filteredPollingUnits.length === 0 ? (
          <div className="rounded-tile border border-vt-frame bg-vt-slate/50 p-8 text-center">
            <p className="font-sans text-lg font-bold text-vt-white">
              {t.puEmptyTitle}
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

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/onboarding?pu=${encodeURIComponent(pu.id)}&code=${encodeURIComponent(pu.puCode)}`}
                      className="vt-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-2 text-[11px]"
                    >
                      <span>Adopt This Polling Unit</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/submit?pu=${encodeURIComponent(pu.id)}`}
                      className="vt-btn-outline inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-2 text-[11px]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Submit Form EC8A</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
