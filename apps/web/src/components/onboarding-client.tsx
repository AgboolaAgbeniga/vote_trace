"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  HydratedPollingUnit,
  LocalGovernment,
  NigerianState,
  Ward,
} from "@votetrace/shared";
import { AlertCircle, CheckCircle2, MapPin, Search } from "lucide-react";
import { useCascadingGeography } from "@/lib/use-cascading-geography";
import { useLocale } from "@/lib/locale-context";

interface OnboardingClientProps {
  displayName: string;
  existingPuId?: string;
  initialStateId?: number;
  preselectedPu?: HydratedPollingUnit | null;
  states: NigerianState[];
  lgas: LocalGovernment[];
  wards: Ward[];
  pollingUnits: HydratedPollingUnit[];
}

export function OnboardingClient({
  displayName,
  existingPuId,
  initialStateId,
  preselectedPu = null,
  states,
  lgas,
  wards,
  pollingUnits,
}: OnboardingClientProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [stateId, setStateId] = useState<number | "">(initialStateId ?? "");
  const [lgaId, setLgaId] = useState<number | "">("");
  const [wardId, setWardId] = useState<number | "">("");
  const [selectedPuId, setSelectedPuId] = useState<string>(
    preselectedPu?.id ?? existingPuId ?? ""
  );
  const [label, setLabel] = useState("My Default Polling Unit");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { availableLgas, availableWards, availablePus: matchingPus } =
    useCascadingGeography({
      stateId,
      lgaId,
      wardId,
      searchQuery,
      initialLgas: lgas,
      initialWards: wards,
      initialPollingUnits: pollingUnits,
    });

  const displayedPus =
    preselectedPu && !matchingPus.some((p) => p.id === preselectedPu.id)
      ? [preselectedPu, ...matchingPus]
      : matchingPus;

  const selectedPu =
    displayedPus.find((p) => p.id === selectedPuId) ??
    (preselectedPu?.id === selectedPuId ? preselectedPu : null) ??
    pollingUnits.find((p) => p.id === selectedPuId) ??
    null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPuId) {
      setError("Select a polling unit before saving.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/users/me/polling-units", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pollingUnitId: selectedPuId,
          label,
          isPrimary: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error ?? "Unable to save polling unit.");
      }

      router.push("/profile?adopted=1");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save polling unit."
      );
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
        <span className="vt-mono-label text-vt-green">
          {t.onboardingEyebrow} · {displayName.toUpperCase()}
        </span>
        <h2 className="mt-1.5 font-sans text-2xl font-bold text-vt-white">
          {t.onboardingTitle}
        </h2>
        <p className="mt-1.5 font-sans text-sm text-vt-secondary">
          {t.onboardingDesc}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-ledger border border-vt-error bg-vt-error/10 p-3 font-sans text-xs text-vt-white"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-vt-error" />
            <span>{error}</span>
          </div>
        )}

        {preselectedPu && (
          <div className="mt-5 flex items-start gap-2.5 rounded-ledger border border-vt-green bg-vt-mint-tint/50 p-3.5 font-sans text-xs text-vt-white">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
            <span>
              Pre-selected Polling Unit:{" "}
              <strong>
                PU {preselectedPu.puCode} ({preselectedPu.name})
              </strong>
              . Review below and click <strong>SAVE DEFAULT POLLING UNIT</strong> to adopt it.
            </span>
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="ob-state"
              className="vt-mono-label mb-1.5 block text-vt-secondary"
            >
              1. STATE / FCT
            </label>
            <select
              id="ob-state"
              value={stateId}
              onChange={(e) => {
                setStateId(e.target.value ? Number(e.target.value) : "");
                setLgaId("");
                setWardId("");
              }}
              className="vt-input w-full"
            >
              <option value="">All 36 States + FCT</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.inecCode}] {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ob-lga"
              className="vt-mono-label mb-1.5 block text-vt-secondary"
            >
              2. LOCAL GOVERNMENT
            </label>
            <select
              id="ob-lga"
              value={lgaId}
              onChange={(e) => {
                setLgaId(e.target.value ? Number(e.target.value) : "");
                setWardId("");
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

          <div>
            <label
              htmlFor="ob-ward"
              className="vt-mono-label mb-1.5 block text-vt-secondary"
            >
              3. WARD / REGISTRATION AREA
            </label>
            <select
              id="ob-ward"
              value={wardId}
              onChange={(e) =>
                setWardId(e.target.value ? Number(e.target.value) : "")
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

        <div className="mt-4">
          <label
            htmlFor="ob-search"
            className="vt-mono-label mb-1.5 block text-vt-secondary"
          >
            OR QUICK SEARCH BY INEC CODE / POLLING UNIT NAME
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vt-secondary" />
            <input
              id="ob-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. 24-08-05-012, Falomo, Wuse, Jakara, Rumuokwuta..."
              className="vt-input w-full pl-10 font-mono text-xs"
            />
          </div>
        </div>

        {/* Selectable Polling Unit List */}
        <div className="mt-6 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
          {displayedPus.map((pu) => {
            const active = pu.id === selectedPuId;
            return (
              <button
                key={pu.id}
                type="button"
                onClick={() => setSelectedPuId(pu.id)}
                className={`flex w-full items-start justify-between gap-4 rounded-tile border p-4 text-left transition-colors duration-150 ${
                  active
                    ? "border-vt-green bg-vt-mint-tint"
                    : "border-vt-frame bg-vt-slate/40 hover:border-vt-white"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-ledger bg-vt-green px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-black tabular-nums">
                      {pu.puCode}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary">
                      {pu.stateName} → {pu.lgaName} → {pu.wardName}
                    </span>
                  </div>
                  <p className="mt-1.5 font-sans text-base font-bold text-vt-white">
                    {pu.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 font-sans text-xs text-vt-secondary">
                    <MapPin className="h-3 w-3 text-vt-green" />
                    <span>{pu.addressDescription}</span>
                  </p>
                </div>

                {active && (
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-vt-green" />
                )}
              </button>
            );
          })}
        </div>

        {selectedPu && (
          <div className="mt-6 grid gap-4 border-t border-vt-frame pt-5 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-7">
              <label
                htmlFor="ob-label"
                className="vt-mono-label mb-1.5 block text-vt-secondary"
              >
                SAVED LOCATION LABEL
              </label>
              <input
                id="ob-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="vt-input w-full"
              />
            </div>

            <div className="sm:col-span-5">
              <button
                type="submit"
                disabled={saving}
                className="vt-btn-primary w-full disabled:opacity-60"
              >
                {saving ? "SAVING DEFAULT PU..." : "SAVE DEFAULT POLLING UNIT"}
              </button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
