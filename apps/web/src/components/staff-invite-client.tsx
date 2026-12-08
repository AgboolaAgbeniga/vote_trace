"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, ShieldAlert, ShieldCheck } from "lucide-react";

export function StaffInviteClient({
  token,
  preview,
  signedInEmail,
}: {
  token: string;
  preview: {
    invitedEmail: string;
    targetRole: "ADMIN" | "AUDITOR";
    note: string | null;
    expiresAt: string;
    isExpired: boolean;
    isAccepted: boolean;
    isRevoked: boolean;
  } | null;
  signedInEmail: string | null;
}) {
  const router = useRouter();
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!preview) {
    return (
      <section className="rounded-feature border border-vt-frame bg-white p-8 text-center">
        <span className="vt-mono-label text-vt-secondary">INVITATION NOT FOUND</span>
        <h1 className="mt-2 font-display text-3xl uppercase text-vt-white">
          INVALID STAFF INVITE LINK
        </h1>
        <p className="mt-3 text-sm text-vt-muted">
          This governance invitation link is invalid or no longer active.
        </p>
      </section>
    );
  }

  const blocked = preview.isExpired || preview.isAccepted || preview.isRevoked;

  async function handleAccept() {
    setAccepting(true);
    setError(null);
    const res = await fetch("/api/v1/admin/staff-invitations/accept", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const json = await res.json();
    setAccepting(false);
    if (!res.ok) {
      setError(json.error ?? "Failed accepting staff invitation.");
      return;
    }
    setDone(true);
    setTimeout(() => {
      router.push("/admin");
      router.refresh();
    }, 1000);
  }

  return (
    <section className="rounded-feature border border-vt-frame bg-white p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-2 text-vt-green">
        <ShieldCheck className="h-5 w-5" />
        <span className="vt-mono-label">GOVERNANCE TEAM INVITATION</span>
      </div>
      <h1 className="font-display text-3xl uppercase text-vt-white">
        JOIN AS {preview.targetRole}
      </h1>
      <p className="font-mono text-xs uppercase text-vt-secondary">
        Bound Email: {preview.invitedEmail} | Expires:{" "}
        {new Date(preview.expiresAt).toLocaleString()}
      </p>
      {preview.note && <p className="text-sm text-vt-muted">{preview.note}</p>}

      {blocked && (
        <div className="flex items-center gap-2 rounded-ledger border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            {preview.isAccepted
              ? "This invitation has already been redeemed."
              : preview.isRevoked
              ? "This invitation was revoked."
              : "This 48-hour invitation has expired."}
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-ledger border border-red-400 bg-red-50 p-3 text-sm text-red-900">
          {error}
        </div>
      )}

      {done && (
        <div className="flex items-center gap-2 rounded-ledger border border-vt-green bg-emerald-50 p-3 text-sm text-emerald-950">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Role activated and synced. Redirecting to /admin...
        </div>
      )}

      {!blocked && !done && (
        <div>
          {!signedInEmail ? (
            <Link
              href={`/login?next=${encodeURIComponent(`/admin/invite/${token}`)}`}
              className="vt-btn-primary inline-block text-xs"
            >
              SIGN IN WITH {preview.invitedEmail} TO ACCEPT
            </Link>
          ) : (
            <button
              type="button"
              disabled={accepting}
              onClick={handleAccept}
              className="vt-btn-primary text-xs"
            >
              {accepting
                ? "ACTIVATING ROLE..."
                : `ACCEPT ${preview.targetRole} ROLE`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
