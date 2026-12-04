"use client";

import { useMemo, useState } from "react";
import {
  classifyLocationProximity,
  computeDistanceMeters,
  type HydratedPollingUnit,
  type HydratedSavedPollingUnit,
  LOCATION_CONSENT_DISCLOSURE,
  LOCATION_CONSENT_VERSION,
  type LocalGovernment,
  type LocationVerificationStatus,
  type NigerianState,
  type Ward,
} from "@votetrace/shared";
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { StatusPill } from "@/components/status-pill";

export interface SelectedReportingLocation {
  pollingUnit: HydratedPollingUnit;
  usedSavedPollingUnit: boolean;
  locationStatus: LocationVerificationStatus;
  distanceToPuMeters: number | null;
  consentVersion: string | null;
}

interface ReportingLocationSwitcherProps {
  primarySavedPu: HydratedSavedPollingUnit | null;
  states: NigerianState[];
  lgas: LocalGovernment[];
  wards: Ward[];
  pollingUnits: HydratedPollingUnit[];
  onSelectionChange?: (selection: SelectedReportingLocation | null) => void;
}

export function ReportingLocationSwitcher({
  primarySavedPu,
  states,
  lgas,
  wards,
  pollingUnits,
  onSelectionChange,
}: ReportingLocationSwitcherProps) {
  const [mode, setMode] = useState<"SAVED" | "ALTERNATE">(
    primarySavedPu ? "SAVED" : "ALTERNATE"
  );
  const [stateId, setStateId] = useState<number | "">(
    primarySavedPu?.pollingUnit.stateId ?? ""
  );
  const [lgaId, setLgaId] = useState<number | "">("");
  const [wardId, setWardId] = useState<number | "">("");
  const [alternatePuId, setAlternatePuId] = useState<string>("");

  const [locationStatus, setLocationStatus] =
    useState<LocationVerificationStatus>("PERMISSION_UNAVAILABLE");
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const [gpsChecking, setGpsChecking] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);

  const availableLgas = useMemo(
    () => (stateId ? lgas.filter((l) => l.stateId === stateId) : lgas),
    [lgas, stateId]
  );

  const availableWards = useMemo(
    () =>
      wards.filter((w) => {
        if (lgaId && w.localGovernmentId !== lgaId) return false;
        if (stateId && w.stateId !== stateId) return false;
        return true;
      }),
    [wards, lgaId, stateId]
  );

  const availablePus = useMemo(
    () =>
      pollingUnits.filter((pu) => {
        if (wardId && pu.wardId !== wardId) return false;
        if (lgaId && pu.localGovernmentId !== lgaId) return false;
        if (stateId && pu.stateId !== stateId) return false;
        return true;
      }),
    [pollingUnits, wardId, lgaId, stateId]
  );

  const activePollingUnit: HydratedPollingUnit | null = useMemo(() => {
    if (mode === "SAVED" && primarySavedPu) {
      return primarySavedPu.pollingUnit;
    }
    return pollingUnits.find((p) => p.id === alternatePuId) ?? null;
  }, [mode, primarySavedPu, pollingUnits, alternatePuId]);

  function notifyParent(
    pu: HydratedPollingUnit | null,
    usedSaved: boolean,
    locStatus: LocationVerificationStatus,
    dist: number | null
  ) {
    if (!onSelectionChange) return;
    if (!pu) {
      onSelectionChange(null);
      return;
    }
    onSelectionChange({
      pollingUnit: pu,
      usedSavedPollingUnit: usedSaved,
      locationStatus: locStatus,
      distanceToPuMeters: dist,
      consentVersion:
        locStatus === "PERMISSION_UNAVAILABLE" ? null : LOCATION_CONSENT_VERSION,
    });
  }

  function handleCheckSupplementaryGps() {
    if (!activePollingUnit) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationStatus("NOT_APPLICABLE_DESKTOP");
      setGpsMessage(
        "Geolocation is not supported by this browser. You can still submit reports normally."
      );
      notifyParent(
        activePollingUnit,
        mode === "SAVED",
        "NOT_APPLICABLE_DESKTOP",
        null
      );
      return;
    }

    setGpsChecking(true);
    setGpsMessage(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsChecking(false);
        if (
          activePollingUnit.latitude !== undefined &&
          activePollingUnit.longitude !== undefined
        ) {
          const dist = computeDistanceMeters(
            pos.coords.latitude,
            pos.coords.longitude,
            activePollingUnit.latitude,
            activePollingUnit.longitude
          );
          const status = classifyLocationProximity(dist);
          setDistanceMeters(dist);
          setLocationStatus(status);
          setGpsMessage(
            status === "GPS_NEAR_POLLING_UNIT"
              ? `Supplementary location captured (${dist.toLocaleString()}m from registered PU point).`
              : `Supplementary location captured (${(dist / 1000).toFixed(
                  1
                )}km from registered PU point).`
          );
          notifyParent(activePollingUnit, mode === "SAVED", status, dist);
        } else {
          setLocationStatus("PERMISSION_UNAVAILABLE");
          setGpsMessage(
            "Polling unit lacks reference coordinates; report proceeds without distance delta."
          );
        }
      },
      () => {
        setGpsChecking(false);
        setDistanceMeters(null);
        setLocationStatus("PERMISSION_UNAVAILABLE");
        setGpsMessage(
          "Location permission declined or unavailable. Reports remain open with PERMISSION_UNAVAILABLE status."
        );
        notifyParent(
          activePollingUnit,
          mode === "SAVED",
          "PERMISSION_UNAVAILABLE",
          null
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  }

  return (
    <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-7">
      <span className="vt-mono-label text-vt-green">
        REPORTING LOCATION SELECTOR · DECOUPLED PER SUBMISSION
      </span>
      <h3 className="mt-1.5 font-sans text-2xl font-bold text-vt-white">
        Where are you reporting from?
      </h3>
      <p className="mt-1.5 font-sans text-sm text-vt-secondary">
        Use your saved default polling unit in one tap, or choose any other
        polling unit for this report without changing your saved profile.
      </p>

      {/* Two-Option Mode Switcher (Phase 2.3 Requirement) */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={!primarySavedPu}
          onClick={() => {
            setMode("SAVED");
            setDistanceMeters(null);
            setLocationStatus("PERMISSION_UNAVAILABLE");
            if (primarySavedPu) {
              notifyParent(
                primarySavedPu.pollingUnit,
                true,
                "PERMISSION_UNAVAILABLE",
                null
              );
            }
          }}
          className={`rounded-tile border p-4 text-left transition-colors duration-150 ${
            mode === "SAVED" && primarySavedPu
              ? "border-vt-green bg-vt-flag/30 text-vt-white"
              : "border-vt-frame bg-vt-slate/50 text-vt-muted disabled:opacity-45"
          }`}
        >
          <span className="font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-vt-green">
            OPTION 1 · FASTEST
          </span>
          <p className="mt-1 font-sans text-base font-bold text-vt-white">
            Use saved polling unit
          </p>
          <p className="mt-1 font-sans text-xs text-vt-secondary">
            {primarySavedPu
              ? `${primarySavedPu.pollingUnit.puCode} · ${primarySavedPu.pollingUnit.name}`
              : "No default polling unit saved yet"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode("ALTERNATE");
            setDistanceMeters(null);
            setLocationStatus("PERMISSION_UNAVAILABLE");
          }}
          className={`rounded-tile border p-4 text-left transition-colors duration-150 ${
            mode === "ALTERNATE"
              ? "border-vt-green bg-vt-flag/30 text-vt-white"
              : "border-vt-frame bg-vt-slate/50 text-vt-muted"
          }`}
        >
          <span className="font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-vt-hover">
            OPTION 2 · TEMPORARY OVERRIDE
          </span>
          <p className="mt-1 font-sans text-base font-bold text-vt-white">
            Choose another polling unit
          </p>
          <p className="mt-1 font-sans text-xs text-vt-secondary">
            Report from another location without altering your default profile.
          </p>
        </button>
      </div>

      {/* Alternate PU Selector */}
      {mode === "ALTERNATE" && (
        <div className="mt-5 grid gap-3 rounded-tile border border-vt-frame bg-vt-slate/40 p-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="alt-state"
              className="vt-mono-label mb-1.5 block text-vt-secondary"
            >
              STATE / FCT
            </label>
            <select
              id="alt-state"
              value={stateId}
              onChange={(e) => {
                setStateId(e.target.value ? Number(e.target.value) : "");
                setLgaId("");
                setWardId("");
                setAlternatePuId("");
              }}
              className="vt-input w-full"
            >
              <option value="">All States + FCT</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.inecCode}] {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="alt-lga"
              className="vt-mono-label mb-1.5 block text-vt-secondary"
            >
              LOCAL GOVERNMENT
            </label>
            <select
              id="alt-lga"
              value={lgaId}
              onChange={(e) => {
                setLgaId(e.target.value ? Number(e.target.value) : "");
                setWardId("");
                setAlternatePuId("");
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
              htmlFor="alt-ward"
              className="vt-mono-label mb-1.5 block text-vt-secondary"
            >
              WARD / REGISTRATION AREA
            </label>
            <select
              id="alt-ward"
              value={wardId}
              onChange={(e) => {
                setWardId(e.target.value ? Number(e.target.value) : "");
                setAlternatePuId("");
              }}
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

          <div>
            <label
              htmlFor="alt-pu"
              className="vt-mono-label mb-1.5 block text-vt-secondary"
            >
              POLLING UNIT ({availablePus.length})
            </label>
            <select
              id="alt-pu"
              value={alternatePuId}
              onChange={(e) => {
                const nextId = e.target.value;
                setAlternatePuId(nextId);
                const found =
                  pollingUnits.find((p) => p.id === nextId) ?? null;
                notifyParent(found, false, locationStatus, distanceMeters);
              }}
              className="vt-input w-full"
            >
              <option value="">Select polling unit...</option>
              {availablePus.map((pu) => (
                <option key={pu.id} value={pu.id}>
                  [{pu.puCode}] {pu.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Active Selected Polling Unit Summary */}
      {activePollingUnit && (
        <div className="mt-5 rounded-tile border border-vt-emerald bg-vt-canvas p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-ledger bg-vt-green px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-black tabular-nums">
              SELECTED PU: {activePollingUnit.puCode}
            </span>
            <StatusPill
              variant={
                locationStatus === "GPS_NEAR_POLLING_UNIT"
                  ? "CORROBORATED_EVIDENCE"
                  : locationStatus === "GPS_CAPTURED_DISTANT"
                  ? "UNDER_VERIFICATION"
                  : "SUBMISSION_RECEIVED"
              }
              customLabel={locationStatus.replaceAll("_", " ")}
            />
          </div>

          <p className="mt-2.5 font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-vt-green">
            {activePollingUnit.stateName} → {activePollingUnit.lgaName} →{" "}
            {activePollingUnit.wardName}
          </p>
          <p className="mt-1 font-sans text-lg font-bold text-vt-white">
            {activePollingUnit.name}
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-sans text-xs text-vt-secondary">
            <MapPin className="h-3.5 w-3.5 text-vt-green" />
            <span>{activePollingUnit.addressDescription}</span>
          </p>

          {/* Phase 2.4 Consent-First Supplementary GPS Helper */}
          <div className="mt-4 border-t border-vt-frame pt-4">
            <p className="font-sans text-xs leading-relaxed text-vt-secondary">
              {LOCATION_CONSENT_DISCLOSURE}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCheckSupplementaryGps}
                disabled={gpsChecking}
                className="vt-btn-outline gap-2"
              >
                {gpsChecking ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Compass className="h-3.5 w-3.5" />
                )}
                <span>
                  {gpsChecking
                    ? "CHECKING GPS..."
                    : "ATTACH SUPPLEMENTARY GPS CHECK (OPTIONAL)"}
                </span>
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[1.3px] text-vt-secondary">
                CONSENT SPEC: {LOCATION_CONSENT_VERSION}
              </span>
            </div>

            {gpsMessage && (
              <p className="mt-2.5 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[1.2px] text-vt-hover">
                {locationStatus === "GPS_NEAR_POLLING_UNIT" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-vt-green" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 text-vt-amber" />
                )}
                <span>{gpsMessage}</span>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
