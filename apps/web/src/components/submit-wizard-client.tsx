"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/lib/locale-context";
import {
  type Election,
  type HydratedPollingUnit,
  type HydratedSavedPollingUnit,
  type LocalGovernment,
  type ManualTallyInput,
  type NigerianState,
  type PoliticalParty,
  type SubmissionMethod,
  validateManualTally,
  type Ward,
} from "@votetrace/shared";
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  FileText,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  WifiOff,
} from "lucide-react";
import {
  ReportingLocationSwitcher,
  type SelectedReportingLocation,
} from "@/components/reporting-location-switcher";
import { PartyLogoBadge } from "@/components/party-logo-badge";
import {
  type AnalyzedUploadFile,
  inspectEvidenceFile,
} from "@/lib/image-quality-guard";
import {
  listOfflineOutbox,
  type OfflineOutboxItem,
  removeFromOfflineOutbox,
  saveToOfflineOutbox,
} from "@/lib/offline-outbox";

interface SubmitWizardClientProps {
  primarySavedPu: HydratedSavedPollingUnit | null;
  initialPollingUnit?: HydratedPollingUnit | null;
  states: NigerianState[];
  lgas: LocalGovernment[];
  wards: Ward[];
  pollingUnits: HydratedPollingUnit[];
  elections: Election[];
  partiesByElection: Record<string, PoliticalParty[]>;
}

function parseIntOrNull(val: string): number | null {
  const trimmed = val.trim();
  if (trimmed === "") return null;
  const num = Number(trimmed);
  return Number.isNaN(num) ? NaN : num;
}

export function SubmitWizardClient({
  primarySavedPu,
  initialPollingUnit = null,
  states,
  lgas,
  wards,
  pollingUnits,
  elections,
  partiesByElection,
}: SubmitWizardClientProps) {
  const { t } = useLocale();
  const router = useRouter();

  const resolvedInitialPu = initialPollingUnit ?? primarySavedPu?.pollingUnit ?? null;

  const [locationSelection, setLocationSelection] =
    useState<SelectedReportingLocation | null>(
      resolvedInitialPu
        ? {
            pollingUnit: resolvedInitialPu,
            usedSavedPollingUnit:
              primarySavedPu?.pollingUnitId === resolvedInitialPu.id,
            locationStatus: "PERMISSION_UNAVAILABLE",
            distanceToPuMeters: null,
            consentVersion: null,
          }
        : null
    );

  const [selectedElectionId, setSelectedElectionId] = useState<string>(
    elections[0]?.id ?? ""
  );
  const [method, setMethod] = useState<SubmissionMethod>("COMBINED");
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Manual Entry State (strings so empty input stays distinct from 0)
  const [accreditedStr, setAccreditedStr] = useState("");
  const [validStr, setValidStr] = useState("");
  const [rejectedStr, setRejectedStr] = useState("");
  const [totalCastStr, setTotalCastStr] = useState("");
  const [partyInputs, setPartyInputs] = useState<Record<number, string>>({});

  // Evidence Files State
  const [files, setFiles] = useState<AnalyzedUploadFile[]>([]);
  const [inspectingFiles, setInspectingFiles] = useState(false);

  // Confirmation & Submission State
  const [acknowledgeWarnings, setAcknowledgeWarnings] = useState(false);
  const [confirmedByUser, setConfirmedByUser] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Offline Outbox & Network State
  const [outboxItems, setOutboxItems] = useState<OfflineOutboxItem[]>([]);
  const [syncingOutbox, setSyncingOutbox] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const activeElection = elections.find((e) => e.id === selectedElectionId);
  const participatingParties = useMemo(
    () => partiesByElection[selectedElectionId] ?? [],
    [partiesByElection, selectedElectionId]
  );

  useEffect(() => {
    listOfflineOutbox()
      .then(setOutboxItems)
      .catch(() => setOutboxItems([]));

    if (typeof navigator !== "undefined") {
      setIsOnline(navigator.onLine);
    }

    const handleOnline = () => {
      setIsOnline(true);
      void listOfflineOutbox()
        .then(async (pending) => {
          if (pending.length === 0) return;
          setSyncingOutbox(true);
          for (const item of pending) {
            try {
              await transmitOutboxItem(item);
              await removeFromOfflineOutbox(item.localId);
            } catch {
              // Keep queued safely for manual or next retry
            }
          }
          const remaining = await listOfflineOutbox().catch(() => []);
          setOutboxItems(remaining);
          setSyncingOutbox(false);
        })
        .catch(() => setSyncingOutbox(false));
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const manualTally: ManualTallyInput | null = useMemo(() => {
    if (method === "PHOTO_ONLY") return null;
    return {
      accreditedVoters: parseIntOrNull(accreditedStr),
      totalValidVotes: parseIntOrNull(validStr),
      rejectedVotes: parseIntOrNull(rejectedStr),
      totalVotesCast: parseIntOrNull(totalCastStr),
      partyVotes: participatingParties.map((p) => {
        const raw = partyInputs[p.id] ?? "0";
        const parsed = raw.trim() === "" ? 0 : Number(raw);
        return {
          partyId: p.id,
          acronym: p.acronym,
          votes: Number.isNaN(parsed) ? -1 : parsed,
        };
      }),
    };
  }, [
    method,
    accreditedStr,
    validStr,
    rejectedStr,
    totalCastStr,
    participatingParties,
    partyInputs,
  ]);

  const validation = useMemo(() => {
    if (!manualTally) return null;
    return validateManualTally(
      manualTally,
      participatingParties.map((p) => p.id)
    );
  }, [manualTally, participatingParties]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;
    if (files.length + selected.length > 4) {
      setSubmitError("You can attach up to 4 files per polling-unit report.");
      return;
    }

    setInspectingFiles(true);
    setSubmitError(null);
    try {
      const analyzed: AnalyzedUploadFile[] = [];
      for (const file of selected) {
        analyzed.push(await inspectEvidenceFile(file));
      }
      setFiles((prev) => [...prev, ...analyzed]);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not inspect selected file."
      );
    } finally {
      setInspectingFiles(false);
      e.target.value = "";
    }
  }

  function removeFile(localId: string) {
    setFiles((prev) => {
      const target = prev.find((f) => f.localId === localId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.localId !== localId);
    });
  }

  async function transmitOutboxItem(item: OfflineOutboxItem): Promise<string> {
    // 1. Create DRAFT
    const draftRes = await fetch("/api/v1/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        electionId: item.electionId,
        pollingUnitId: item.pollingUnitId,
        usedSavedPollingUnit: item.usedSavedPollingUnit,
        method: item.method,
        manualTally: item.manualTally,
        locationStatus: item.locationStatus,
        distanceToPuMeters: item.distanceToPuMeters,
        consentVersion: item.consentVersion,
      }),
    });
    const draftJson = await draftRes.json();
    if (!draftRes.ok || !draftJson?.data?.id) {
      throw new Error(draftJson?.error ?? "Failed to initialize submission.");
    }
    const submissionId = draftJson.data.id as string;

    // 2. Upload each file with client SHA-256 verification
    for (const f of item.files) {
      const fd = new FormData();
      fd.append("file", f.blob, f.fileName);
      fd.append("clientSha256", f.sha256Hex);
      fd.append("qualityWarnings", JSON.stringify(f.qualityWarnings));

      const docRes = await fetch(
        `/api/v1/submissions/${submissionId}/documents`,
        {
          method: "POST",
          body: fd,
        }
      );
      const docJson = await docRes.json();
      if (!docRes.ok) {
        throw new Error(docJson?.error ?? `Upload failed for ${f.fileName}.`);
      }
    }

    // 3. Confirm & seal immutable submission
    const confirmRes = await fetch(
      `/api/v1/submissions/${submissionId}/confirm`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmedByUser: true,
          acknowledgeWarnings: item.acknowledgeWarnings,
        }),
      }
    );
    const confirmJson = await confirmRes.json();
    if (!confirmRes.ok || !confirmJson?.data?.publicShareSlug) {
      throw new Error(confirmJson?.error ?? "Confirmation failed.");
    }

    return confirmJson.data.publicShareSlug as string;
  }

  async function handleConfirmAndSubmit() {
    if (!locationSelection || !activeElection) return;
    if (!confirmedByUser) {
      setSubmitError(
        "Tick the accuracy confirmation box before submitting your report."
      );
      return;
    }
    if (
      validation &&
      validation.warnings.length > 0 &&
      !acknowledgeWarnings
    ) {
      setSubmitError(
        "Confirm that the highlighted arithmetic warnings match the announced result sheet as written."
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const outboxItem: OfflineOutboxItem = {
      localId: `vt-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      status: "SAVED_ON_DEVICE",
      electionId: activeElection.id,
      electionTitle: activeElection.title,
      pollingUnitId: locationSelection.pollingUnit.id,
      pollingUnitCode: locationSelection.pollingUnit.puCode,
      usedSavedPollingUnit: locationSelection.usedSavedPollingUnit,
      method,
      manualTally,
      locationStatus: locationSelection.locationStatus,
      distanceToPuMeters: locationSelection.distanceToPuMeters,
      consentVersion: locationSelection.consentVersion,
      acknowledgeWarnings,
      files: files.map((f) => ({
        fileName: f.fileName,
        mimeType: f.mimeType,
        sha256Hex: f.sha256Hex,
        qualityWarnings: f.qualityWarnings,
        blob: f.file,
      })),
    };

    // Priority 1: Always persist to device IndexedDB before attempting network upload
    await saveToOfflineOutbox(outboxItem).catch(() => {});

    try {
      const slug = await transmitOutboxItem(outboxItem);
      await removeFromOfflineOutbox(outboxItem.localId).catch(() => {});
      router.push(`/submissions/${slug}`);
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Network interrupted while uploading.";
      outboxItem.status = "RETRY_REQUIRED";
      outboxItem.lastError = msg;
      await saveToOfflineOutbox(outboxItem).catch(() => {});
      setOutboxItems(await listOfflineOutbox().catch(() => [outboxItem]));
      setSubmitError(
        `Saved safely on this device (${msg}). Use 'Sync Pending Reports' below once connection is steady.`
      );
      setSubmitting(false);
    }
  }

  async function handleSyncPendingOutbox() {
    setSyncingOutbox(true);
    setSubmitError(null);
    const items = await listOfflineOutbox();
    let lastSlug: string | null = null;
    for (const item of items) {
      try {
        lastSlug = await transmitOutboxItem(item);
        await removeFromOfflineOutbox(item.localId);
      } catch (err) {
        item.status = "RETRY_REQUIRED";
        item.lastError =
          err instanceof Error ? err.message : "Retry failed.";
        await saveToOfflineOutbox(item);
      }
    }
    const remaining = await listOfflineOutbox();
    setOutboxItems(remaining);
    setSyncingOutbox(false);
    if (remaining.length === 0 && lastSlug) {
      router.push(`/submissions/${lastSlug}`);
      router.refresh();
    }
  }

  const canProceedToStep2 = Boolean(locationSelection && activeElection);
  const canProceedToStep3 = useMemo(() => {
    if (method === "MANUAL_ONLY") {
      return Boolean(validation?.isValid);
    }
    if (method === "PHOTO_ONLY") {
      return files.length > 0;
    }
    return Boolean(validation?.isValid && files.length > 0);
  }, [method, validation, files.length]);

  return (
    <div className="space-y-8">
      {/* Live Weak/Offline Network Banner for 2G Election-Day Field Use */}
      {!isOnline && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-tile border border-vt-amber bg-vt-amber/10 p-4"
        >
          <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-vt-amber" />
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-amber">
              OFFLINE / WEAK SIGNAL DETECTED
            </p>
            <p className="mt-1 font-sans text-xs text-vt-white">
              You can still complete your Form EC8A report now. It will be hashed with SHA-256 and
              stored safely in your device IndexedDB outbox until network signal returns.
            </p>
          </div>
        </div>
      )}

      {/* Offline Outbox Recovery Banner */}
      {outboxItems.length > 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-tile border border-vt-amber bg-vt-amber/10 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-vt-amber" />
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-amber">
                OFFLINE DEVICE OUTBOX: {outboxItems.length} REPORT(S) SAVED ON
                THIS DEVICE
              </p>
              <p className="mt-1 font-sans text-xs text-vt-muted">
                Your sealed evidence and hashes are stored safely in IndexedDB.
                Tap Sync Now when your connection returns.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={syncingOutbox}
            onClick={handleSyncPendingOutbox}
            className="vt-btn-primary gap-2 shrink-0"
          >
            <RefreshCw
              className={`h-4 w-4 ${syncingOutbox ? "animate-spin" : ""}`}
            />
            <span>{syncingOutbox ? "SYNCING..." : "SYNC PENDING REPORTS"}</span>
          </button>
        </div>
      )}

      {/* Progress Stepper */}
      <ol className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { num: 1 as const, label: t.submitStep1, short: t.submitStep1Short },
          { num: 2 as const, label: t.submitStep2, short: t.submitStep2Short },
          { num: 3 as const, label: t.submitStep3, short: t.submitStep3Short },
        ].map((s) => (
          <li key={s.num}>
            <button
              type="button"
              onClick={() => {
                if (s.num === 1) setStep(1);
                if (s.num === 2 && canProceedToStep2) setStep(2);
                if (s.num === 3 && canProceedToStep2 && canProceedToStep3)
                  setStep(3);
              }}
              className={`min-h-[44px] w-full rounded-tile border px-2.5 py-2.5 text-center font-mono text-[10px] font-bold uppercase tracking-[1px] transition-colors sm:px-4 sm:py-3 sm:text-left sm:text-xs sm:tracking-[1.5px] ${
                step === s.num
                  ? "border-vt-green bg-vt-green text-white"
                  : step > s.num
                  ? "border-vt-rail bg-vt-rail text-white"
                  : "border-vt-frame bg-vt-slate text-vt-secondary"
              }`}
            >
              <span className="sm:hidden">{s.short}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          </li>
        ))}
      </ol>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-ledger border border-vt-error bg-vt-error/10 p-4 font-sans text-sm text-vt-white"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-vt-error" />
          <span>{submitError}</span>
        </div>
      )}

      {/* =========================================================
          STEP 1: LOCATION & ELECTION CATEGORY
      ========================================================= */}
      {step === 1 && (
        <div className="space-y-6">
          <ReportingLocationSwitcher
            primarySavedPu={primarySavedPu}
            initialPollingUnit={initialPollingUnit}
            states={states}
            lgas={lgas}
            wards={wards}
            pollingUnits={pollingUnits}
            onSelectionChange={setLocationSelection}
          />

          <div className="rounded-feature border border-vt-frame bg-white p-5 shadow-sm sm:p-6 lg:p-7">
            <span className="vt-mono-label text-vt-green">
              {t.submitStep1bEyebrow}
            </span>
            <h3 className="mt-1.5 font-sans text-2xl font-bold text-vt-white">
              {t.submitStep1bTitle}
            </h3>
            <p className="mt-1.5 font-sans text-sm text-vt-secondary">
              {t.submitStep1bDesc}
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {elections.map((elec) => {
                const selected = elec.id === selectedElectionId;
                const count = (partiesByElection[elec.id] ?? []).length;
                return (
                  <button
                    key={elec.id}
                    type="button"
                    onClick={() => {
                      setSelectedElectionId(elec.id);
                      setPartyInputs({});
                    }}
                    className={`rounded-tile border p-4 text-left transition-colors ${
                      selected
                        ? "border-vt-green bg-vt-mint-tint"
                        : "border-vt-frame bg-vt-slate/60 hover:border-vt-green"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-ledger bg-vt-flag px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[1.4px] text-white">
                        FORM {elec.officialFormCode}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[1.2px] text-vt-hover">
                        {count} PARTIES
                      </span>
                    </div>
                    <p className="mt-2 font-sans text-base font-bold text-vt-white">
                      {elec.title}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[1.2px] text-vt-secondary">
                      {elec.category.replaceAll("_", " ")} · {elec.electionDate}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={!canProceedToStep2}
                onClick={() => setStep(2)}
                className="vt-btn-primary disabled:opacity-45"
              >
                {t.submitContinueBtn} →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 2: REPORTING METHOD (COMBINED / MANUAL / PHOTO)
      ========================================================= */}
      {step === 2 && activeElection && locationSelection && (
        <div className="space-y-6">
          {/* 3-Method Switcher (Rules 1, 2, 3) */}
          <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-7">
            <span className="vt-mono-label text-vt-green">
              {t.submitStep2Eyebrow}
            </span>
            <h3 className="mt-1.5 font-sans text-2xl font-bold text-vt-white">
              {t.submitStep2Title} · {activeElection.title} · PU{" "}
              {locationSelection.pollingUnit.puCode}
            </h3>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: "COMBINED" as const,
                  tag: t.submitModeCombinedTag,
                  title: t.submitModeCombinedTitle,
                  desc: t.submitModeCombinedDesc,
                },
                {
                  id: "MANUAL_ONLY" as const,
                  tag: t.submitModeManualTag,
                  title: t.submitModeManualTitle,
                  desc: t.submitModeManualDesc,
                },
                {
                  id: "PHOTO_ONLY" as const,
                  tag: t.submitModePhotoTag,
                  title: t.submitModePhotoTitle,
                  desc: t.submitModePhotoDesc,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMethod(opt.id)}
                  className={`rounded-tile border p-4 text-left transition-colors ${
                    method === opt.id
                      ? "border-vt-green bg-vt-mint-tint"
                      : "border-vt-frame bg-vt-slate/60 hover:border-vt-green"
                  }`}
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[1.5px] text-vt-green">
                    {opt.tag}
                  </span>
                  <p className="mt-1 font-sans text-base font-bold text-vt-white">
                    {opt.title}
                  </p>
                  <p className="mt-1 font-sans text-xs text-vt-secondary">
                    {opt.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Manual Result Sheet Ledger (COMBINED or MANUAL_ONLY) */}
          {method !== "PHOTO_ONLY" && (
            <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="vt-mono-label text-vt-green">
                    OFFICIAL FORM {activeElection.officialFormCode} LEDGER
                  </span>
                  <h4 className="mt-1 font-sans text-xl font-bold text-vt-white">
                    {t.submitLedgerPartiesHeading} ({participatingParties.length})
                  </h4>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary tabular-nums">
                  {t.submitPartySumLabel}{" "}
                  <strong className="text-vt-green">
                    {(validation?.partyVotesSum ?? 0).toLocaleString()}
                  </strong>
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {participatingParties.map((party) => (
                  <div
                    key={party.id}
                    className="flex items-center justify-between gap-3 rounded-tile border border-vt-frame bg-vt-slate/40 p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <PartyLogoBadge
                        acronym={party.acronym}
                        name={party.name}
                        logoUrl={party.logoUrl}
                        size="md"
                      />
                      <div className="min-w-0">
                        <span className="inline-block rounded-ledger bg-[#111827] px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-[1.4px] text-white">
                          {party.acronym}
                        </span>
                        <p className="mt-1 truncate font-sans text-xs text-vt-secondary">
                          {party.name}
                        </p>
                      </div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      inputMode="numeric"
                      aria-label={`Votes for ${party.acronym}`}
                      value={partyInputs[party.id] ?? ""}
                      onChange={(e) =>
                        setPartyInputs((prev) => ({
                          ...prev,
                          [party.id]: e.target.value,
                        }))
                      }
                      placeholder="0"
                      className="vt-input w-24 text-right font-mono text-base font-bold tabular-nums"
                    />
                  </div>
                ))}
              </div>

              {/* Summary Figures */}
              <div className="mt-6 border-t border-vt-frame pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="vt-mono-label text-vt-green">
                    BALLOT SUMMARY FIGURES (REQUIRED)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setValidStr(String(validation?.partyVotesSum ?? 0))
                      }
                      className="rounded-pill border border-vt-frame px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[1.3px] text-vt-hover hover:border-vt-green"
                    >
                      FILL VALID = PARTY SUM ({validation?.partyVotesSum ?? 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const v = Number(validStr || 0);
                        const r = Number(rejectedStr || 0);
                        if (!Number.isNaN(v) && !Number.isNaN(r)) {
                          setTotalCastStr(String(v + r));
                        }
                      }}
                      className="rounded-pill border border-vt-frame px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[1.3px] text-vt-hover hover:border-vt-green"
                    >
                      FILL TOTAL CAST = VALID + REJECTED
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      id: "f-acc",
                      label: t.submitAccreditedLabel,
                      value: accreditedStr,
                      setter: setAccreditedStr,
                    },
                    {
                      id: "f-valid",
                      label: t.submitValidVotesLabel,
                      value: validStr,
                      setter: setValidStr,
                    },
                    {
                      id: "f-rej",
                      label: t.submitRejectedLabel,
                      value: rejectedStr,
                      setter: setRejectedStr,
                    },
                    {
                      id: "f-cast",
                      label: t.submitTotalCastLabel,
                      value: totalCastStr,
                      setter: setTotalCastStr,
                    },
                  ].map((field) => (
                    <div key={field.id}>
                      <label
                        htmlFor={field.id}
                        className="vt-mono-label mb-1.5 block text-vt-secondary"
                      >
                        {field.label}
                      </label>
                      <input
                        id={field.id}
                        type="number"
                        min={0}
                        step={1}
                        inputMode="numeric"
                        value={field.value}
                        onChange={(e) => field.setter(e.target.value)}
                        placeholder="0"
                        className="vt-input w-full text-right font-mono text-base font-bold tabular-nums"
                      />
                    </div>
                  ))}
                </div>

                {/* Live Validation Feedback (Never Auto-Alters Figures) */}
                {validation && validation.errors.length > 0 && (
                  <div className="mt-5 space-y-2 rounded-ledger border border-vt-error bg-vt-error/10 p-4">
                    <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-error">
                      <AlertCircle className="h-4 w-4" />
                      <span>COMPLETE REQUIRED NUMERIC FIELDS</span>
                    </p>
                    <ul className="list-disc space-y-1 pl-5 font-sans text-xs text-vt-white">
                      {validation.errors.map((err, i) => (
                        <li key={i}>{err.message}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {validation && validation.warnings.length > 0 && (
                  <div className="mt-5 space-y-2 rounded-ledger border border-vt-amber bg-vt-amber/10 p-4">
                    <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-amber">
                      <AlertTriangle className="h-4 w-4" />
                      <span>
                        ARITHMETIC CONSISTENCY CHECK (NO FIGURES ALTERED)
                      </span>
                    </p>
                    <ul className="list-disc space-y-1 pl-5 font-sans text-xs text-vt-white">
                      {validation.warnings.map((w, i) => (
                        <li key={i}>{w.message}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Photograph / Document Uploader (COMBINED or PHOTO_ONLY) */}
          {method !== "MANUAL_ONLY" && (
            <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-7">
              <span className="vt-mono-label text-vt-green">
                {t.submitPhotoSectionHeading}
              </span>
              <h4 className="mt-1 font-sans text-xl font-bold text-vt-white">
                {t.submitPhotoUploadBtn} (Form {activeElection.officialFormCode})
              </h4>
              <p className="mt-1 font-sans text-xs text-vt-secondary">
                Client computes a cryptographic SHA-256 hash before upload and
                checks for blur, low light, or flash glare so your evidence is
                clear.
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <label className="vt-btn-primary cursor-pointer gap-2">
                  <Camera className="h-4 w-4" />
                  <span>
                    {inspectingFiles
                      ? "ANALYZING & HASHING..."
                      : "TAKE PHOTO / UPLOAD SHEET"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/heic,image/heif,application/pdf"
                    multiple
                    onChange={handleFileSelect}
                    className="sr-only"
                  />
                </label>

                <label className="vt-btn-outline cursor-pointer gap-2">
                  <Upload className="h-4 w-4" />
                  <span>CHOOSE FROM GALLERY / FILES</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/heic,image/heif,application/pdf"
                    multiple
                    onChange={handleFileSelect}
                    className="sr-only"
                  />
                </label>
              </div>

              {files.length > 0 && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {files.map((f) => (
                    <div
                      key={f.localId}
                      className="rounded-tile border border-vt-frame bg-vt-slate/50 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-sans text-sm font-bold text-vt-white">
                            {f.fileName}
                          </p>
                          <p className="font-mono text-[10px] uppercase tracking-[1.2px] text-vt-secondary tabular-nums">
                            {(f.fileSizeBytes / 1024).toFixed(0)} KB ·{" "}
                            {f.width && f.height
                              ? `${f.width}x${f.height}PX`
                              : f.mimeType}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(f.localId)}
                          className="rounded-full border border-vt-frame p-1.5 text-vt-secondary hover:border-vt-error hover:text-vt-error"
                          aria-label={`Remove ${f.fileName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {f.previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={f.previewUrl}
                          alt={`Preview of ${f.fileName}`}
                          className="mt-3 max-h-52 w-full rounded-nested border border-vt-frame object-contain bg-vt-black"
                        />
                      ) : (
                        <div className="mt-3 flex h-28 items-center justify-center rounded-nested border border-vt-frame bg-vt-canvas text-vt-secondary">
                          <FileText className="mr-2 h-5 w-5 text-vt-green" />
                          <span className="font-mono text-xs uppercase">
                            DOCUMENT SEALED ({f.mimeType})
                          </span>
                        </div>
                      )}

                      <p className="mt-3 truncate rounded-ledger bg-vt-canvas px-2.5 py-1 font-mono text-[10px] uppercase tracking-[1.2px] text-vt-green tabular-nums">
                        SHA-256: {f.sha256Hex.slice(0, 24)}...
                      </p>

                      {f.qualityWarnings.length > 0 && (
                        <ul className="mt-2.5 space-y-1">
                          {f.qualityWarnings.map((w, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-1.5 font-sans text-xs text-vt-amber"
                            >
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="vt-btn-secondary w-full sm:w-auto"
            >
              ← {t.submitBackBtn}
            </button>
            <button
              type="button"
              disabled={!canProceedToStep3}
              onClick={() => setStep(3)}
              className="vt-btn-primary w-full disabled:opacity-45 sm:w-auto"
            >
              {t.submitContinueBtn} →
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 3: CONFIRMATION SUMMARY & ATTESTATION (PHASE 3.6)
      ========================================================= */}
      {step === 3 && activeElection && locationSelection && (
        <div className="rounded-feature border border-vt-green bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.6px] text-vt-green">
            <ShieldCheck className="h-4 w-4" />
            <span>{t.submitStep3Eyebrow}</span>
          </div>
          <h3 className="mt-2 font-sans text-2xl font-bold text-vt-white">
            {t.submitStep3Title}
          </h3>

          <dl className="mt-5 grid gap-4 border-y border-vt-frame py-5 font-mono text-xs uppercase tracking-[1.3px] sm:grid-cols-3">
            <div>
              <dt className="text-vt-secondary">ELECTION</dt>
              <dd className="mt-1 text-vt-white">{activeElection.title}</dd>
            </div>
            <div>
              <dt className="text-vt-secondary">POLLING UNIT</dt>
              <dd className="mt-1 text-vt-green">
                {locationSelection.pollingUnit.puCode} ·{" "}
                {locationSelection.pollingUnit.name}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">REPORTING MODE</dt>
              <dd className="mt-1 text-vt-white">
                {method.replaceAll("_", " ")}
              </dd>
            </div>
          </dl>

          {manualTally && (
            <div className="mt-6">
              <h4 className="vt-mono-label text-vt-secondary">
                MANUALLY ENTERED PARTY VOTES & SUMMARY
              </h4>
              <div className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {manualTally.partyVotes.map((pv) => (
                  <div
                    key={pv.partyId}
                    className="flex items-center justify-between rounded-ledger border border-vt-frame bg-vt-slate/50 px-3 py-2 font-mono text-xs tabular-nums"
                  >
                    <span className="font-bold text-vt-white">
                      {pv.acronym}
                    </span>
                    <span className="font-bold text-vt-green">
                      {pv.votes.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                {[
                  { k: "ACCREDITED", v: manualTally.accreditedVoters },
                  { k: "VALID VOTES", v: manualTally.totalValidVotes },
                  { k: "REJECTED", v: manualTally.rejectedVotes },
                  { k: "TOTAL CAST", v: manualTally.totalVotesCast },
                ].map((m) => (
                  <div
                    key={m.k}
                    className="rounded-tile border border-vt-frame bg-vt-canvas p-3 font-mono text-xs tabular-nums"
                  >
                    <span className="block text-[10px] text-vt-secondary">
                      {m.k}
                    </span>
                    <span className="mt-1 block text-lg font-bold text-vt-white">
                      {(m.v ?? 0).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {files.length > 0 && (
            <div className="mt-6">
              <h4 className="vt-mono-label text-vt-secondary">
                SEALED DOCUMENT EVIDENCE ({files.length})
              </h4>
              <ul className="mt-2 space-y-2">
                {files.map((f) => (
                  <li
                    key={f.localId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-ledger border border-vt-frame bg-vt-slate/40 px-3.5 py-2.5 font-mono text-xs"
                  >
                    <span className="text-vt-white">{f.fileName}</span>
                    <span className="text-vt-green tabular-nums">
                      SHA-256: {f.sha256Hex.slice(0, 28)}...
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Explicit Checkboxes */}
          <div className="mt-6 space-y-3 border-t border-vt-frame pt-5">
            {validation && validation.warnings.length > 0 && (
              <label className="flex cursor-pointer items-start gap-3 rounded-ledger border border-vt-amber bg-vt-amber/10 p-3.5">
                <input
                  type="checkbox"
                  checked={acknowledgeWarnings}
                  onChange={(e) => setAcknowledgeWarnings(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#2ED47A]"
                />
                <span className="font-sans text-xs leading-relaxed text-vt-white">
                  I reviewed the {validation.warnings.length} arithmetic
                  warning(s) above and confirm that these exact figures appear
                  on the announced polling-unit result sheet as written.
                </span>
              </label>
            )}

            <label className="flex cursor-pointer items-start gap-3 rounded-ledger border border-vt-white bg-vt-slate/40 p-3.5">
              <input
                type="checkbox"
                checked={confirmedByUser}
                onChange={(e) => setConfirmedByUser(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#2ED47A]"
              />
              <span className="font-sans text-xs leading-relaxed text-vt-white">
                I confirm that these figures and/or photographs accurately
                represent the election result I am reporting for{" "}
                <strong>PU {locationSelection.pollingUnit.puCode}</strong>. Once
                confirmed, original evidence cannot be silently edited or
                deleted.
              </span>
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setStep(2)}
              className="vt-btn-secondary w-full sm:w-auto"
            >
              ← {t.submitBackBtn}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmAndSubmit}
              className="vt-btn-primary w-full gap-2 disabled:opacity-60 sm:w-auto"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {submitting ? t.submitSealingBtn : t.submitConfirmSealBtn}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
