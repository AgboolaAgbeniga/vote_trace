"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  PARTNER_ORG_TYPE_LABELS,
  type PartnerMemberRole,
  type PartnerOrgStatus,
  type PartnerOrgType,
} from "@votetrace/shared";

interface PartnerInviteClientProps {
  token: string;
  preview: {
    invitationId: string;
    invitedEmail: string;
    memberRole: PartnerMemberRole;
    expiresAt: string;
    isExpired: boolean;
    isAccepted: boolean;
    isRevoked: boolean;
    organization: {
      id: string;
      orgCode: string;
      name: string;
      shortName: string;
      orgType: PartnerOrgType;
      status: PartnerOrgStatus;
    } | null;
  } | null;
  signedInEmail: string | null;
  signedInRole: string | null;
}

export function PartnerInviteClient({
  token,
  preview,
  signedInEmail,
  signedInRole,
}: PartnerInviteClientProps) {
  const router = useRouter();
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  if (!preview || !preview.organization) {
    return (
      <section className="rounded-feature border border-vt-frame bg-white p-8 text-center">
        <span className="vt-mono-label text-vt-secondary">INVITATION NOT FOUND</span>
        <h1 className="mt-2 font-display text-3xl uppercase text-vt-white">
          INVALID INVITATION LINK
        </h1>
        <p className="mt-3 text-sm text-vt-muted">
          This delegation invitation link is invalid or has already been removed.
        </p>
        <div className="mt-6">
          <Link href="/partners" className="vt-btn-primary">
            OBSERVERS &amp; PARTNERS PORTAL
          </Link>
        </div>
      </section>
    );
  }

  const blocked = preview.isExpired || preview.isAccepted || preview.isRevoked;

  async function handleAccept() {
    setAccepting(true);
    setError(null);
    const res = await fetch("/api/v1/partner/invitations/accept", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const json = await res.json();
    setAccepting(false);
    if (!res.ok) {
      setError(json.error ?? "Could not accept invitation.");
      return;
    }
    setAccepted(true);
    setTimeout(() => {
      router.push("/partners");
      router.refresh();
    }, 1000);
  }

  return (
    <section className="rounded-feature border border-vt-frame bg-white p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-2 text-vt-green">
        <ShieldCheck className="h-5 w-5" />
        <span className="vt-mono-label">DELEGATION INVITATION</span>
      </div>

      <div>
        <h1 className="font-display text-3xl uppercase text-vt-white">
          {preview.organization.name}
        </h1>
        <p className="mt-1 font-mono text-xs uppercase text-vt-secondary">
          {PARTNER_ORG_TYPE_LABELS[preview.organization.orgType]} | Role:{" "}
          {preview.memberRole} | Invited Email: {preview.invitedEmail}
        </p>
      </div>

      {blocked && (
        <div className="flex items-center gap-2 rounded-ledger border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            {preview.isAccepted
              ? "This single-use invitation has already been accepted."
              : preview.isRevoked
              ? "This invitation was revoked by the organization administrator."
              : "This invitation link has expired."}
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-ledger border border-red-400 bg-red-50 p-3 text-sm text-red-900">
          {error}
        </div>
      )}

      {accepted && (
        <div className="flex items-center gap-2 rounded-ledger border border-vt-green bg-emerald-50 p-3 text-sm text-emerald-950">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Invitation accepted. Redirecting to your Partner Situation Room...
        </div>
      )}

      {!blocked && !accepted && (
        <div className="space-y-4">
          {!signedInEmail ? (
            <div className="space-y-3">
              <p className="text-sm text-vt-muted">
                Sign in with <strong>{preview.invitedEmail}</strong> (via 1-tap
                Google OAuth or Email) to activate your delegation membership.
              </p>
              <Link
                href={`/login?next=${encodeURIComponent(`/partners/invite/${token}`)}`}
                className="vt-btn-primary inline-block text-xs"
              >
                SIGN IN TO ACCEPT INVITATION
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-vt-muted">
                Signed in as <strong>{signedInEmail}</strong> ({signedInRole}).
              </p>
              <button
                type="button"
                disabled={accepting}
                onClick={handleAccept}
                className="vt-btn-primary text-xs"
              >
                {accepting ? "ACTIVATING MEMBERSHIP..." : "ACCEPT & ENTER SITUATION ROOM"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
