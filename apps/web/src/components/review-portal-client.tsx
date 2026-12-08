"use client";

import { useState } from "react";
import type {
  ReviewTaskType,
  TranscriptionLegibility,
  VerificationDecision,
} from "@votetrace/shared";
import type { ReviewTaskDetail } from "@/lib/verification-repo";
import { useLocale } from "@/lib/locale-context";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  RotateCw,
  Scale,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface ReviewPortalClientProps {
  reviewerRole: string;
  canTranscribe: boolean;
  canAdjudicate: boolean;
}

export function ReviewPortalClient({
  reviewerRole,
  canTranscribe,
  canAdjudicate,
}: ReviewPortalClientProps) {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState<ReviewTaskType>(
    canTranscribe ? "TRANSCRIBE" : "ADJUDICATE"
  );
  const [task, setTask] = useState<ReviewTaskDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Image controls
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  // Blind transcription state
  const [legibility, setLegibility] = useState<TranscriptionLegibility>("LEGIBLE");
  const [observedPuCode, setObservedPuCode] = useState("");
  const [accreditedVoters, setAccreditedVoters] = useState("");
  const [totalValidVotes, setTotalValidVotes] = useState("");
  const [rejectedVotes, setRejectedVotes] = useState("");
  const [totalVotesCast, setTotalVotesCast] = useState("");
  const [partyInputs, setPartyInputs] = useState<Record<number, string>>({});
  const [wordsFiguresAgree, setWordsFiguresAgree] = useState(true);
  const [startedAtMs, setStartedAtMs] = useState<number>(Date.now());

  // Adjudication state
  const [decision, setDecision] = useState<VerificationDecision>("APPROVED");
  const [rationale, setRationale] = useState("");

  function resetForms(nextTask: ReviewTaskDetail | null) {
    setZoom(1);
    setRotation(0);
    setLegibility("LEGIBLE");
    setObservedPuCode("");
    setAccreditedVoters("");
    setTotalValidVotes("");
    setRejectedVotes("");
    setTotalVotesCast("");
    setWordsFiguresAgree(true);
    setDecision("APPROVED");
    setRationale("");
    setStartedAtMs(Date.now());
    if (nextTask) {
      const initial: Record<number, string> = {};
      for (const p of nextTask.participatingParties) {
        initial[p.id] = "";
      }
      setPartyInputs(initial);
    } else {
      setPartyInputs({});
    }
  }

  async function handleClaimNext(type: ReviewTaskType) {
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/v1/review/tasks/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskType: type }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? "Unable to claim next task.");
      const claimed = (json?.data ?? null) as ReviewTaskDetail | null;
      setTask(claimed);
      resetForms(claimed);
      if (!claimed) {
        setMessage(
          `No eligible ${type.toLowerCase()} tasks in the queue right now (your own submissions are automatically excluded).`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to claim task.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitTranscription(e: React.FormEvent) {
    e.preventDefault();
    if (!task) return;
    setSubmitting(true);
    setError(null);
    setMessage(null);

    const parseNum = (v: string) => (v.trim() === "" ? null : Number(v));
    const partyVotes = Object.entries(partyInputs)
      .filter(([, val]) => val.trim() !== "")
      .map(([pid, val]) => ({
        partyId: Number(pid),
        votes: Number(val),
      }));

    try {
      const res = await fetch(
        `/api/v1/review/tasks/${task.assignmentId}/transcription`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            legibility,
            observedPuCode: observedPuCode.trim() || null,
            accreditedVoters: parseNum(accreditedVoters),
            totalValidVotes: parseNum(totalValidVotes),
            rejectedVotes: parseNum(rejectedVotes),
            totalVotesCast: parseNum(totalVotesCast),
            partyVotes,
            wordsFiguresAgree,
            secondsSpent: Math.max(1, Math.round((Date.now() - startedAtMs) / 1000)),
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? "Failed to submit transcription.");
      setMessage(
        `Blind transcription recorded. Outcome: ${json?.data?.outcome ?? "RECORDED"}.`
      );
      setTask(null);
      resetForms(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitDecision(e: React.FormEvent) {
    e.preventDefault();
    if (!task) return;
    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch(
        `/api/v1/review/tasks/${task.assignmentId}/decision`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision, rationale }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? "Failed to record decision.");
      setMessage(
        `Adjudication saved (${json?.data?.decision}) and appended to audit log.`
      );
      setTask(null);
      resetForms(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Adjudication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-feature border border-vt-slate bg-vt-panel p-4">
        <div className="flex items-center gap-2">
          {canTranscribe && (
            <button
              type="button"
              onClick={() => {
                setActiveTab("TRANSCRIBE");
                setTask(null);
              }}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-bold uppercase tracking-[1.4px] transition ${
                activeTab === "TRANSCRIBE"
                  ? "bg-vt-green text-white"
                  : "border border-vt-frame bg-white text-vt-white hover:border-vt-green"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{t.reviewTabTranscribe}</span>
            </button>
          )}
          {canAdjudicate && (
            <button
              type="button"
              onClick={() => {
                setActiveTab("ADJUDICATE");
                setTask(null);
              }}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-bold uppercase tracking-[1.4px] transition ${
                activeTab === "ADJUDICATE"
                  ? "bg-vt-green text-white"
                  : "border border-vt-frame bg-white text-vt-white hover:border-vt-green"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{t.reviewTabAdjudicate}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary">
            ROLE: {reviewerRole}
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleClaimNext(activeTab)}
            className="min-h-[44px] rounded-full bg-[#111827] px-5 py-2 font-mono text-xs font-bold uppercase tracking-[1.4px] text-white transition hover:bg-vt-green disabled:opacity-50"
          >
            {loading ? t.commonLoading : `${t.reviewClaimNextBtn} ${activeTab}`}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-ledger border border-vt-error bg-vt-error/10 p-4 font-sans text-sm text-vt-white"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-vt-error" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="flex items-start gap-2 rounded-ledger border border-vt-green bg-vt-green/10 p-4 font-sans text-sm text-vt-white">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
          <span>{message}</span>
        </div>
      )}

      {!task ? (
        <div className="rounded-feature border border-dashed border-vt-frame bg-vt-canvas p-10 text-center">
          <p className="font-mono text-xs uppercase tracking-[1.5px] text-vt-secondary">
            {t.reviewNoTaskTitle}
          </p>
          <p className="mt-2 font-sans text-sm text-vt-muted">
            Click <strong>CLAIM NEXT {activeTab}</strong> above to lock the highest-priority
            eligible item for 15 minutes.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Evidence Image Viewer */}
          <div className="rounded-feature border border-vt-white bg-vt-canvas p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vt-frame pb-3">
              <div>
                <span className="vt-mono-label text-vt-green">
                  {task.evidenceReferenceNo} · PRIORITY {task.priority}
                </span>
                <p className="mt-0.5 font-sans text-xs text-vt-muted">
                  {task.electionTitle} | {task.stateName} · {task.lgaName} · {task.wardName}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                  className="rounded border border-vt-frame p-1.5 text-vt-white hover:border-vt-green"
                  title="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
                  className="rounded border border-vt-frame p-1.5 text-vt-white hover:border-vt-green"
                  title="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="rounded border border-vt-frame p-1.5 text-vt-white hover:border-vt-green"
                  title="Rotate 90 degrees"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 max-h-[340px] overflow-auto rounded-ledger border border-vt-frame bg-vt-slate p-3 sm:max-h-[480px] lg:max-h-[640px]">
              {task.documentSignedUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={task.documentSignedUrl}
                  alt={`Evidence sheet for ${task.evidenceReferenceNo}`}
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transformOrigin: "top left",
                  }}
                  className="max-w-full transition-transform"
                />
              ) : (
                <div className="py-16 text-center font-mono text-xs text-vt-secondary">
                  No re-encoded image derivative available for this task (mime:{" "}
                  {task.documentMimeType ?? "none"}).
                </div>
              )}
            </div>
          </div>

          {/* Right: Blind Transcription OR Adjudication Form */}
          <div className="rounded-feature border border-vt-white bg-vt-canvas p-5 lg:col-span-6">
            {task.taskType === "TRANSCRIBE" ? (
              <form onSubmit={handleSubmitTranscription} className="space-y-4">
                <div>
                  <span className="vt-mono-label text-vt-green">
                    BLIND ENTRY (CITIZEN FIGURES HIDDEN)
                  </span>
                  <h2 className="mt-1 font-sans text-lg font-bold text-vt-white">
                    Transcribe Result Sheet Exactly as Written
                  </h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="vt-mono-label mb-1 block text-vt-secondary">
                      IMAGE LEGIBILITY
                    </label>
                    <select
                      value={legibility}
                      onChange={(e) =>
                        setLegibility(e.target.value as TranscriptionLegibility)
                      }
                      className="vt-input w-full"
                    >
                      <option value="LEGIBLE">Legible Form EC8A</option>
                      <option value="PARTIALLY_LEGIBLE">Partially Legible</option>
                      <option value="ILLEGIBLE">Illegible / Too Blurry</option>
                      <option value="NOT_A_RESULT_SHEET">Not a Result Sheet</option>
                    </select>
                  </div>
                  <div>
                    <label className="vt-mono-label mb-1 block text-vt-secondary">
                      PU CODE ON SHEET
                    </label>
                    <input
                      type="text"
                      value={observedPuCode}
                      onChange={(e) => setObservedPuCode(e.target.value)}
                      placeholder="e.g. 24-08-05-012"
                      className="vt-input w-full font-mono text-sm"
                    />
                  </div>
                </div>

                {(legibility === "LEGIBLE" || legibility === "PARTIALLY_LEGIBLE") && (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="vt-mono-label mb-1 block text-vt-secondary">
                          ACCREDITED VOTERS
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={accreditedVoters}
                          onChange={(e) => setAccreditedVoters(e.target.value)}
                          className="vt-input w-full font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="vt-mono-label mb-1 block text-vt-secondary">
                          TOTAL VALID VOTES
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={totalValidVotes}
                          onChange={(e) => setTotalValidVotes(e.target.value)}
                          className="vt-input w-full font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="vt-mono-label mb-1 block text-vt-secondary">
                          REJECTED VOTES
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={rejectedVotes}
                          onChange={(e) => setRejectedVotes(e.target.value)}
                          className="vt-input w-full font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="vt-mono-label mb-1 block text-vt-secondary">
                          TOTAL VOTES CAST
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={totalVotesCast}
                          onChange={(e) => setTotalVotesCast(e.target.value)}
                          className="vt-input w-full font-mono tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="max-h-60 overflow-y-auto rounded-ledger border border-vt-frame p-3">
                      <p className="vt-mono-label mb-2 text-vt-secondary">
                        PARTY SCORES (ENTER 0 WHERE SHEET SHOWS ZERO)
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {task.participatingParties.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-2 rounded border border-vt-slate px-2.5 py-1.5"
                          >
                            <span className="font-mono text-xs font-bold text-vt-white">
                              {p.acronym}
                            </span>
                            <input
                              type="number"
                              min={0}
                              value={partyInputs[p.id] ?? ""}
                              onChange={(e) =>
                                setPartyInputs((prev) => ({
                                  ...prev,
                                  [p.id]: e.target.value,
                                }))
                              }
                              className="w-24 rounded border border-vt-frame bg-vt-panel px-2 py-1 text-right font-mono text-xs text-vt-white tabular-nums"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center gap-2 font-sans text-xs text-vt-muted">
                      <input
                        type="checkbox"
                        checked={wordsFiguresAgree}
                        onChange={(e) => setWordsFiguresAgree(e.target.checked)}
                        className="h-4 w-4 accent-vt-green"
                      />
                      <span>
                        Written words and printed digits agree across the sheet
                      </span>
                    </label>
                  </>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-vt-green px-6 py-3 font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-black transition hover:bg-vt-hover disabled:opacity-50"
                >
                  {submitting ? "SAVING..." : "SUBMIT BLIND TRANSCRIPTION"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmitDecision} className="space-y-4">
                <div>
                  <span className="vt-mono-label text-vt-amber">
                    ADJUDICATION · {task.queueReason}
                  </span>
                  <h2 className="mt-1 font-sans text-lg font-bold text-vt-white">
                    Compare Records &amp; Record Neutral Decision
                  </h2>
                </div>

                {task.ruleFlags && task.ruleFlags.length > 0 && (
                  <div className="space-y-1.5 rounded-ledger border border-vt-amber/40 bg-vt-amber/10 p-3">
                    <p className="font-mono text-[11px] font-bold uppercase text-vt-amber">
                      DETERMINISTIC RULE FLAGS
                    </p>
                    {task.ruleFlags.map((f, idx) => (
                      <p key={idx} className="font-sans text-xs text-vt-white">
                        [{f.ruleId}] {f.message}
                      </p>
                    ))}
                  </div>
                )}

                <div className="rounded-ledger border border-vt-frame p-3 font-mono text-xs">
                  <p className="text-vt-secondary">CITIZEN MANUAL TOTALS</p>
                  {task.manualTally ? (
                    <p className="mt-1 text-vt-white tabular-nums">
                      Accredited: {task.manualTally.accreditedVoters ?? "N/A"} | Valid:{" "}
                      {task.manualTally.totalValidVotes ?? "N/A"} | Rejected:{" "}
                      {task.manualTally.rejectedVotes ?? "N/A"} | Cast:{" "}
                      {task.manualTally.totalVotesCast ?? "N/A"}
                    </p>
                  ) : (
                    <p className="mt-1 text-vt-muted">Photo-only submission (no manual entry).</p>
                  )}
                  <p className="mt-3 text-vt-secondary">
                    BLIND TRANSCRIPTIONS RECORDED: {task.transcriptions?.length ?? 0}
                  </p>
                </div>

                <div>
                  <label className="vt-mono-label mb-1 block text-vt-secondary">
                    ADJUDICATION DECISION
                  </label>
                  <select
                    value={decision}
                    onChange={(e) =>
                      setDecision(e.target.value as VerificationDecision)
                    }
                    className="vt-input w-full"
                  >
                    <option value="APPROVED">APPROVED (Matches result sheet)</option>
                    <option value="CORROBORATED">CORROBORATED</option>
                    <option value="CONFLICTING">CONFLICTING (Preserve all clusters)</option>
                    <option value="FURTHER_EVIDENCE_REQUESTED">
                      FURTHER EVIDENCE REQUESTED
                    </option>
                    <option value="REJECTED">
                      REJECTED (Unreadable or invalid sheet; evidence retained)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="vt-mono-label mb-1 block text-vt-secondary">
                    NEUTRAL RATIONALE (MINIMUM 20 CHARACTERS)
                  </label>
                  <textarea
                    required
                    minLength={20}
                    rows={3}
                    value={rationale}
                    onChange={(e) => setRationale(e.target.value)}
                    placeholder="State strictly factual observations from the sheet without alleging fraud or declaring winners."
                    className="vt-input w-full font-sans text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-vt-green px-6 py-3 font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-black transition hover:bg-vt-hover disabled:opacity-50"
                >
                  {submitting ? "RECORDING..." : "RECORD ADJUDICATION DECISION"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
