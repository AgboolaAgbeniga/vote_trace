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
import { getEmailDomain, isInstitutionalDomain } from "@/lib/partner-invite-utils";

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
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState(preview?.invitedEmail ?? "");
  const [password, setPassword] = useState("");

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

  const institutionalDomain = preview?.invitedEmail
    ? getEmailDomain(preview.invitedEmail)
    : null;
  const domainColleagueAllowed = preview?.invitedEmail
    ? isInstitutionalDomain(preview.invitedEmail)
    : false;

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

  async function handleMagicActivate(e: React.FormEvent) {
    e.preventDefault();
    setAccepting(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/partner/invitations/magic-accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          email: workEmail,
          displayName: fullName,
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error ?? "Could not activate your partner workspace.");
        setAccepting(false);
        return;
      }
      setAccepted(true);
      setAccepting(false);
      setTimeout(() => {
        router.push("/partners");
        router.refresh();
      }, 900);
    } catch {
      setError("Network error while activating workspace. Please try again.");
      setAccepting(false);
    }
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
            <div className="space-y-4">
              <form
                onSubmit={handleMagicActivate}
                className="space-y-4 rounded-tile border border-vt-frame bg-vt-slate/40 p-5"
              >
                <div>
                  <span className="vt-mono-label text-vt-green">
                    1-STEP INSTITUTIONAL ONBOARDING
                  </span>
                  <p className="mt-1 text-sm text-vt-muted">
                    Create your coordinator credentials below to activate{" "}
                    <strong>{preview.organization.name}</strong> immediately.
                    {domainColleagueAllowed && institutionalDomain
                      ? ` Any verified @${institutionalDomain} colleague may enter their work email below.`
                      : ` This private link is restricted to ${preview.invitedEmail}.`}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="partner-full-name"
                      className="vt-mono-label mb-1.5 block text-vt-secondary"
                    >
                      FULL NAME *
                    </label>
                    <input
                      id="partner-full-name"
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Adaora Okafor"
                      className="vt-input w-full"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="partner-work-email"
                      className="vt-mono-label mb-1.5 block text-vt-secondary"
                    >
                      INSTITUTIONAL EMAIL *
                    </label>
                    <input
                      id="partner-work-email"
                      type="email"
                      required
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      placeholder={preview.invitedEmail}
                      className="vt-input w-full"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="partner-password"
                    className="vt-mono-label mb-1.5 block text-vt-secondary"
                  >
                    CREATE PASSWORD (MIN 8 CHARACTERS) *
                  </label>
                  <input
                    id="partner-password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="vt-input w-full"
                  />
                </div>

                <button
                  type="submit"
                  disabled={accepting}
                  className="vt-btn-primary w-full text-xs sm:w-auto"
                >
                  {accepting
                    ? "ACTIVATING WORKSPACE..."
                    : "ACTIVATE WORKSPACE & ENTER PORTAL"}
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-vt-frame pt-3 text-xs text-vt-muted">
                <span>Already have a VoteTrace account?</span>
                <Link
                  href={`/login?next=${encodeURIComponent(`/partners/invite/${token}`)}`}
                  className="font-mono font-bold uppercase text-vt-green hover:underline"
                >
                  Sign in to accept invitation
                </Link>
              </div>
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
