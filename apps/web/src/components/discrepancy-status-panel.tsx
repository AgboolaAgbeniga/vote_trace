"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DB_DISCREPANCY_REVIEW_STATUSES,
  type DiscrepancyReviewStatus,
} from "@votetrace/shared";
import { ShieldCheck } from "lucide-react";

export function DiscrepancyStatusPanel({
  discrepancyCode,
  currentStatus,
  reviewerRole,
}: {
  discrepancyCode: string;
  currentStatus: DiscrepancyReviewStatus;
  reviewerRole: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<DiscrepancyReviewStatus>(currentStatus);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (note.trim().length < 20) {
      setError(
        "Please provide a neutral factual rationale of at least 20 characters."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/v1/discrepancies/${encodeURIComponent(discrepancyCode)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, note: note.trim() }),
        }
      );
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to record investigation update.");
        return;
      }
      setNote("");
      setSuccess(
        `Appended immutable audit entry and updated status to ${status.replaceAll("_", " ")}.`
      );
      router.refresh();
    } catch {
      setError("Network error while recording investigation update.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-feature border border-vt-green bg-vt-canvas p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-vt-green" />
          <h2 className="vt-mono-label text-vt-green">
            RBAC DISCREPANCY INVESTIGATION PANEL ({reviewerRole})
          </h2>
        </div>
        <span className="font-mono text-[11px] uppercase text-vt-secondary">
          APPEND-ONLY AUDIT TRAIL
        </span>
      </div>

      <p className="mt-2 font-sans text-xs leading-relaxed text-vt-muted">
        Numerical snapshots on this discrepancy report are permanently frozen at
        the database level. Submitting this form appends a timestamped,
        role-attributed entry to the public investigation history and logs a
        hash-chained audit event.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="disc-review-status"
            className="block font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-secondary"
          >
            NEXT REVIEW STATUS
          </label>
          <select
            id="disc-review-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as DiscrepancyReviewStatus)}
            className="mt-1.5 w-full rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
          >
            {DB_DISCREPANCY_REVIEW_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="disc-review-note"
            className="block font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-secondary"
          >
            NEUTRAL FACTUAL RATIONALE (MIN 20 CHARACTERS)
          </label>
          <textarea
            id="disc-review-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Cite document hashes, amended EC8A/EC8B version numbers, or verification findings objectively..."
            className="mt-1.5 w-full rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-sans text-sm text-vt-white placeholder:text-vt-secondary"
          />
        </div>

        {error && (
          <p className="rounded-tile border border-vt-orange bg-vt-slate px-3 py-2 font-mono text-xs text-vt-orange">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-tile border border-vt-green bg-vt-slate px-3 py-2 font-mono text-xs text-vt-green">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="vt-btn-primary disabled:opacity-50"
        >
          {submitting ? "RECORDING AUDIT ENTRY..." : "RECORD INVESTIGATION UPDATE"}
        </button>
      </form>
    </section>
  );
}
