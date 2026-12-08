"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Copy,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import {
  PARTNER_ORG_TYPE_LABELS,
  PARTNER_ORG_TYPES,
  type PartnerOrgType,
} from "@votetrace/shared";
import type {
  GovernanceAuditItem,
  PartnerApiKeyRecord,
  PartnerOrganizationRecord,
  ReviewerApplicationRecord,
} from "@/lib/governance-repo";
import type { EvidenceStreamItem } from "@/lib/results-repo";

interface AdminControlRoomProps {
  actorRole: string;
  initialPulse: {
    migration0009Ready: boolean;
    telemetry: {
      evaluation: { overallSeverity: string; summaryText: string };
      snapshot: {
        submissionsTotal: number;
        submissionsLast1h: number;
        discrepanciesOpenCount: number;
        activeLegalHoldsCount: number;
        auditChainValid: boolean;
        latestCheckpointCode: string | null;
      };
    };
    governanceCounts: {
      pendingReviewerApps: number;
      accreditedPartnersCount: number;
      pendingPartnersCount: number;
      activeApiKeysCount: number;
      totalReportsGenerated: number;
    };
    recentSubmissions: EvidenceStreamItem[];
    recentDiscrepancies: Array<{
      discrepancyCode: string;
      comparisonLevel: string;
      discrepancyCategory: string;
      humanReviewStatus: string;
      stateName: string | null;
      pollingUnitCode: string | null;
      detectedAt: string;
    }>;
  };
  initialReviewerApps: ReviewerApplicationRecord[];
  initialPartnerOrgs: PartnerOrganizationRecord[];
  initialApiKeys: PartnerApiKeyRecord[];
  initialAuditEvents: GovernanceAuditItem[];
  parties: Array<{ id: number; acronym: string; name: string }>;
}

type AdminTab = "pulse" | "reviewers" | "partners" | "keys_audit";

export function AdminControlRoomClient({
  actorRole,
  initialPulse,
  initialReviewerApps,
  initialPartnerOrgs,
  initialApiKeys,
  initialAuditEvents,
  parties,
}: AdminControlRoomProps) {
  const isAdmin = actorRole === "ADMIN";
  const [activeTab, setActiveTab] = useState<AdminTab>("pulse");
  const [pulse, setPulse] = useState(initialPulse);
  const [reviewerApps, setReviewerApps] = useState(initialReviewerApps);
  const [partnerOrgs, setPartnerOrgs] = useState(initialPartnerOrgs);
  const [apiKeys, setApiKeys] = useState(initialApiKeys);
  const [auditEvents, setAuditEvents] = useState(initialAuditEvents);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Create partner form state
  const [orgName, setOrgName] = useState("");
  const [orgShortName, setOrgShortName] = useState("");
  const [orgType, setOrgType] = useState<PartnerOrgType>("INTL_OBSERVER_MISSION");
  const [countryCode, setCountryCode] = useState("NG");
  const [linkedPartyId, setLinkedPartyId] = useState<string>("");
  const [contactEmail, setContactEmail] = useState("");
  const [accredRef, setAccredRef] = useState("");
  const [rateLimitRpm, setRateLimitRpm] = useState("120");
  const [isPubliclyListed, setIsPubliclyListed] = useState(false);
  const [creatingOrg, setCreatingOrg] = useState(false);

  // Invite link modal state
  const [inviteOrgId, setInviteOrgId] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState<string | null>(null);

  async function refreshAll() {
    setRefreshing(true);
    setErrorMsg(null);
    try {
      const [pRes, rRes, oRes, kRes, aRes] = await Promise.all([
        fetch("/api/v1/admin/pulse"),
        fetch("/api/v1/admin/reviewer-applications"),
        fetch("/api/v1/admin/partners"),
        fetch("/api/v1/admin/api-keys"),
        fetch("/api/v1/admin/audit-events?limit=60"),
      ]);
      if (pRes.ok) setPulse((await pRes.json()).data);
      if (rRes.ok) setReviewerApps((await rRes.json()).data);
      if (oRes.ok) setPartnerOrgs((await oRes.json()).data);
      if (kRes.ok) setApiKeys((await kRes.json()).data);
      if (aRes.ok) setAuditEvents((await aRes.json()).data);
    } finally {
      setRefreshing(false);
    }
  }

  async function handleReviewerDecision(
    appId: string,
    decision: "APPROVED" | "REJECTED" | "REVOKED"
  ) {
    setErrorMsg(null);
    setStatusMsg(null);
    const res = await fetch(`/api/v1/admin/reviewer-applications/${appId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        decision,
        decisionNotes: `Marked ${decision} via Super-Admin Control Room`,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error ?? "Failed updating reviewer application.");
      return;
    }
    setStatusMsg(`Reviewer application ${decision.toLowerCase()} and synced to Auth JWT.`);
    await refreshAll();
  }

  async function handleCreateOrg(e: React.FormEvent) {
    e.preventDefault();
    setCreatingOrg(true);
    setErrorMsg(null);
    setStatusMsg(null);
    const res = await fetch("/api/v1/admin/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: orgName,
        shortName: orgShortName,
        orgType,
        countryCode,
        linkedPartyId: orgType === "POLITICAL_PARTY" ? Number(linkedPartyId) : null,
        officialContactEmail: contactEmail,
        accreditationReference: accredRef || null,
        rateLimitRpm: Number(rateLimitRpm) || 120,
        isPubliclyListed,
      }),
    });
    const json = await res.json();
    setCreatingOrg(false);
    if (!res.ok) {
      setErrorMsg(json.error ?? "Failed accrediting partner organization.");
      return;
    }
    setOrgName("");
    setOrgShortName("");
    setContactEmail("");
    setAccredRef("");
    setLinkedPartyId("");
    setIsPubliclyListed(false);
    setStatusMsg(`Accredited ${json.data.name} (${json.data.orgCode}).`);
    await refreshAll();
  }

  async function handleUpdateOrgStatus(
    orgId: string,
    status: "ACCREDITED" | "SUSPENDED" | "REVOKED"
  ) {
    setErrorMsg(null);
    setStatusMsg(null);
    const res = await fetch(`/api/v1/admin/partners/${orgId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        suspendedReason: status === "ACCREDITED" ? null : `Set to ${status} by Admin`,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error ?? "Failed updating organization.");
      return;
    }
    setStatusMsg(`Updated ${json.data.name} status to ${status}.`);
    await refreshAll();
  }

  async function handleIssueOrgAdminInvite(orgId: string) {
    if (!inviteEmail.trim()) return;
    setErrorMsg(null);
    setStatusMsg(null);
    const res = await fetch(`/api/v1/admin/partners/${orgId}/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invitedEmail: inviteEmail.trim(),
        memberRole: "ORG_ADMIN",
        expiresInDays: 7,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error ?? "Failed generating invitation link.");
      return;
    }
    const fullUrl = `${window.location.origin}${json.data.invitePath}`;
    setGeneratedInviteUrl(fullUrl);
    setInviteEmail("");
    setStatusMsg("Single-use ORG_ADMIN invite link generated. Copy and deliver securely.");
  }

  async function handleRevokeKey(keyId: string) {
    setErrorMsg(null);
    setStatusMsg(null);
    const res = await fetch(`/api/v1/admin/api-keys/${keyId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Revoked via Super-Admin Control Room kill-switch" }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error ?? "Failed revoking API key.");
      return;
    }
    setStatusMsg("API key revoked immediately and logged to audit_events.");
    await refreshAll();
  }

  return (
    <div className="space-y-6">
      {!pulse.migration0009Ready && (
        <div className="rounded-feature border border-vt-orange bg-amber-50 p-4 text-sm text-amber-950">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[1.3px]">
                Migration 0009 Pending on Live Database
              </p>
              <p className="mt-1">
                Run <code>pnpm db:migrate</code> with your OVHcloud Postgres tunnel
                open to create the partner organization, API key, reviewer
                application, and verifiable briefing tables.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">System Health</p>
          <p className="mt-1 font-display text-2xl uppercase text-vt-green">
            {pulse.telemetry.evaluation.overallSeverity}
          </p>
          <p className="mt-1 text-xs text-vt-muted">
            Submissions (1h): {pulse.telemetry.snapshot.submissionsLast1h}
          </p>
        </div>
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">Pending Reviewers</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-vt-white">
            {pulse.governanceCounts.pendingReviewerApps}
          </p>
          <p className="mt-1 text-xs text-vt-muted">Non-partisan queue</p>
        </div>
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">Accredited Partners</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-vt-white">
            {pulse.governanceCounts.accreditedPartnersCount}
          </p>
          <p className="mt-1 text-xs text-vt-muted">
            Pending review: {pulse.governanceCounts.pendingPartnersCount}
          </p>
        </div>
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">Active API Keys</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-vt-white">
            {pulse.governanceCounts.activeApiKeysCount}
          </p>
          <p className="mt-1 text-xs text-vt-muted">Scoped read-only feeds</p>
        </div>
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">Sealed Briefings</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-vt-white">
            {pulse.governanceCounts.totalReportsGenerated}
          </p>
          <p className="mt-1 text-xs text-vt-muted">
            Checkpoint: {pulse.telemetry.snapshot.latestCheckpointCode ?? "NONE"}
          </p>
        </div>
      </div>

      {/* Tabs + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-vt-frame pb-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["pulse", "Live Election-Day Pulse", Activity],
              ["reviewers", `Reviewer Queue (${reviewerApps.length})`, UserCheck],
              ["partners", `Partner Orgs (${partnerOrgs.length})`, Building2],
              ["keys_audit", `API Keys & Audit (${apiKeys.length})`, KeyRound],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-feature px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-[1.2px] transition-colors ${
                activeTab === id
                  ? "bg-vt-flag text-white"
                  : "border border-vt-frame bg-white text-vt-white hover:bg-vt-slate"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={refreshAll}
          disabled={refreshing}
          className="vt-btn-outline inline-flex items-center gap-2 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          REFRESH
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-feature border border-vt-green bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-feature border border-red-400 bg-red-50 px-4 py-3 text-sm text-red-900">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: LIVE ELECTION-DAY PULSE */}
      {activeTab === "pulse" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-feature border border-vt-frame bg-white p-5">
            <h2 className="vt-mono-label text-vt-green">
              Latest Confirmed Polling-Unit Submissions (Zero PII)
            </h2>
            <div className="mt-4 space-y-2.5">
              {pulse.recentSubmissions.length === 0 ? (
                <p className="text-sm text-vt-muted">
                  No confirmed submissions recorded yet.
                </p>
              ) : (
                pulse.recentSubmissions.slice(0, 12).map((item) => (
                  <div
                    key={item.submissionId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-ledger border border-vt-frame/70 bg-vt-slate/40 px-3 py-2 text-xs"
                  >
                    <div>
                      <Link
                        href={`/submissions/${item.publicShareSlug}`}
                        className="font-mono font-bold text-vt-green hover:underline"
                      >
                        {item.evidenceReferenceNo}
                      </Link>
                      <p className="text-vt-muted">
                        {item.pollingUnitCode} | {item.stateName} ({item.lgaName})
                      </p>
                    </div>
                    <span className="rounded-ledger bg-white px-2 py-0.5 font-mono text-[10px] uppercase text-vt-white border border-vt-frame">
                      {item.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-feature border border-vt-frame bg-white p-5">
            <h2 className="vt-mono-label text-vt-green">
              Active Discrepancy Reports (DSC-2027)
            </h2>
            <div className="mt-4 space-y-2.5">
              {pulse.recentDiscrepancies.length === 0 ? (
                <p className="text-sm text-vt-muted">
                  No open discrepancy reports currently logged.
                </p>
              ) : (
                pulse.recentDiscrepancies.map((d) => (
                  <div
                    key={d.discrepancyCode}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-ledger border border-vt-frame/70 bg-vt-slate/40 px-3 py-2 text-xs"
                  >
                    <div>
                      <Link
                        href={`/discrepancies/${d.discrepancyCode}`}
                        className="font-mono font-bold text-vt-green hover:underline"
                      >
                        {d.discrepancyCode}
                      </Link>
                      <p className="text-vt-muted">
                        {d.comparisonLevel} | {d.stateName ?? "National"}{" "}
                        {d.pollingUnitCode ? `(${d.pollingUnitCode})` : ""}
                      </p>
                    </div>
                    <span className="rounded-ledger bg-white px-2 py-0.5 font-mono text-[10px] uppercase text-vt-white border border-vt-frame">
                      {d.humanReviewStatus}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: REVIEWER ACCREDITATION QUEUE */}
      {activeTab === "reviewers" && (
        <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="vt-mono-label text-vt-green">
                Independent Reviewer Accreditation Queue
              </h2>
              <p className="mt-1 text-xs text-vt-muted">
                Approvals dual-sync public.users.role and Supabase Auth JWT
                app_metadata. Active Political Party delegates are hard-blocked.
              </p>
            </div>
          </div>

          {reviewerApps.length === 0 ? (
            <p className="text-sm text-vt-muted">
              No reviewer applications submitted yet. Citizens can apply from
              their /profile page.
            </p>
          ) : (
            <div className="space-y-3">
              {reviewerApps.map((app) => (
                <div
                  key={app.id}
                  className="rounded-feature border border-vt-frame p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-sans text-sm font-bold text-vt-white">
                        {app.applicantName}{" "}
                        <span className="font-mono text-xs font-normal text-vt-muted">
                          ({app.applicantEmail ?? app.userId})
                        </span>
                      </p>
                      <p className="font-mono text-[11px] uppercase text-vt-secondary">
                        Current Role: {app.applicantCurrentRole} | Org:{" "}
                        {app.organizationName ?? "Independent Citizen"} | Languages:{" "}
                        {app.languages.join(", ")}
                      </p>
                    </div>
                    <span className="rounded-ledger border border-vt-frame bg-vt-slate px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-vt-white">
                      {app.status}
                    </span>
                  </div>

                  <p className="text-sm text-vt-muted">{app.motivation}</p>

                  {app.hasPartyConflict && (
                    <div className="flex items-center gap-2 rounded-ledger border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      Conflict-of-interest block: user holds an active POLITICAL_PARTY
                      membership and cannot be granted adjudication privileges.
                    </div>
                  )}

                  {isAdmin && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {app.status !== "APPROVED" && (
                        <button
                          type="button"
                          disabled={app.hasPartyConflict}
                          onClick={() => handleReviewerDecision(app.id, "APPROVED")}
                          className="vt-btn-primary inline-flex items-center gap-1.5 text-xs disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          APPROVE REVIEWER
                        </button>
                      )}
                      {app.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleReviewerDecision(app.id, "REJECTED")}
                          className="vt-btn-outline inline-flex items-center gap-1.5 text-xs"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          REJECT
                        </button>
                      )}
                      {app.status === "APPROVED" && (
                        <button
                          type="button"
                          onClick={() => handleReviewerDecision(app.id, "REVOKED")}
                          className="rounded-feature border border-red-400 px-3 py-1.5 font-mono text-xs font-bold uppercase text-red-700 hover:bg-red-50"
                        >
                          REVOKE ROLE
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: PARTNER ORGANIZATIONS */}
      {activeTab === "partners" && (
        <div className="space-y-6">
          {isAdmin && (
            <form
              onSubmit={handleCreateOrg}
              className="rounded-feature border border-vt-frame bg-white p-5 space-y-4"
            >
              <h2 className="vt-mono-label text-vt-green">
                Accredit International Mission, CSO, Media, or Political Party
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="vt-mono-label text-vt-secondary">
                    Organization Full Name
                  </label>
                  <input
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. EU Election Observation Mission Nigeria"
                    className="vt-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="vt-mono-label text-vt-secondary">
                    Short Name / Acronym
                  </label>
                  <input
                    required
                    value={orgShortName}
                    onChange={(e) => setOrgShortName(e.target.value)}
                    placeholder="e.g. EUEOM-NG"
                    className="vt-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="vt-mono-label text-vt-secondary">
                    Organization Category
                  </label>
                  <select
                    value={orgType}
                    onChange={(e) => setOrgType(e.target.value as PartnerOrgType)}
                    className="vt-input vt-select mt-1 w-full"
                  >
                    {PARTNER_ORG_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {PARTNER_ORG_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
                {orgType === "POLITICAL_PARTY" && (
                  <div>
                    <label className="vt-mono-label text-vt-secondary">
                      Linked INEC Registered Party
                    </label>
                    <select
                      required
                      value={linkedPartyId}
                      onChange={(e) => setLinkedPartyId(e.target.value)}
                      className="vt-input vt-select mt-1 w-full"
                    >
                      <option value="">Select Party...</option>
                      {parties.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.acronym} | {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="vt-mono-label text-vt-secondary">
                    Official Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="mission@organization.org"
                    className="vt-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="vt-mono-label text-vt-secondary">
                    Country (ISO-2) &amp; Rate Limit (RPM)
                  </label>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <input
                      value={countryCode}
                      maxLength={2}
                      onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                      placeholder="NG"
                      className="vt-input w-full"
                    />
                    <input
                      type="number"
                      min={10}
                      max={2000}
                      value={rateLimitRpm}
                      onChange={(e) => setRateLimitRpm(e.target.value)}
                      className="vt-input w-full"
                    />
                  </div>
                </div>
                <div>
                  <label className="vt-mono-label text-vt-secondary">
                    INEC Accreditation Ref (Optional)
                  </label>
                  <input
                    value={accredRef}
                    onChange={(e) => setAccredRef(e.target.value)}
                    placeholder="INEC/EOM/2027/..."
                    className="vt-input mt-1 w-full"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-vt-white">
                <input
                  type="checkbox"
                  checked={isPubliclyListed}
                  onChange={(e) => setIsPubliclyListed(e.target.checked)}
                />
                Opt-in to display organization name in the public /partners directory
                (default: private)
              </label>

              <button
                type="submit"
                disabled={creatingOrg}
                className="vt-btn-primary text-xs"
              >
                {creatingOrg ? "ACCREDITING..." : "ACCREDIT ORGANIZATION"}
              </button>
            </form>
          )}

          {generatedInviteUrl && (
            <div className="rounded-feature border border-vt-green bg-emerald-50 p-4 space-y-2">
              <p className="font-mono text-xs font-bold uppercase text-emerald-900">
                Single-Use Organization Admin Invite Link (Expires in 7 Days)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="break-all rounded bg-white px-2.5 py-1.5 text-xs border border-emerald-200">
                  {generatedInviteUrl}
                </code>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(generatedInviteUrl)}
                  className="vt-btn-outline inline-flex items-center gap-1.5 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  COPY LINK
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {partnerOrgs.length === 0 ? (
              <p className="text-sm text-vt-muted">
                No partner organizations accredited yet.
              </p>
            ) : (
              partnerOrgs.map((org) => (
                <div
                  key={org.id}
                  className="rounded-feature border border-vt-frame bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-sans text-base font-bold text-vt-white">
                        {org.name}{" "}
                        <span className="font-mono text-xs font-normal text-vt-muted">
                          ({org.orgCode})
                        </span>
                      </p>
                      <p className="font-mono text-[11px] uppercase text-vt-secondary">
                        {PARTNER_ORG_TYPE_LABELS[org.orgType]} | {org.countryCode} |{" "}
                        {org.officialContactEmail} | {org.rateLimitRpm} RPM |{" "}
                        {org.isPubliclyListed ? "Public Directory" : "Private"}
                      </p>
                    </div>
                    <span className="rounded-ledger border border-vt-frame bg-vt-slate px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-vt-white">
                      {org.status}
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="flex flex-wrap items-center gap-2">
                      {org.status !== "ACCREDITED" && (
                        <button
                          type="button"
                          onClick={() => handleUpdateOrgStatus(org.id, "ACCREDITED")}
                          className="vt-btn-primary text-xs"
                        >
                          APPROVE / ACCREDIT
                        </button>
                      )}
                      {org.status === "ACCREDITED" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setInviteOrgId(inviteOrgId === org.id ? null : org.id)
                            }
                            className="vt-btn-outline text-xs"
                          >
                            ISSUE ORG_ADMIN INVITE
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateOrgStatus(org.id, "SUSPENDED")}
                            className="rounded-feature border border-amber-500 px-3 py-1.5 font-mono text-xs font-bold uppercase text-amber-800 hover:bg-amber-50"
                          >
                            SUSPEND
                          </button>
                        </>
                      )}
                      {org.status !== "REVOKED" && (
                        <button
                          type="button"
                          onClick={() => handleUpdateOrgStatus(org.id, "REVOKED")}
                          className="rounded-feature border border-red-400 px-3 py-1.5 font-mono text-xs font-bold uppercase text-red-700 hover:bg-red-50"
                        >
                          REVOKE
                        </button>
                      )}
                    </div>
                  )}

                  {inviteOrgId === org.id && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-vt-frame">
                      <input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="Founding ORG_ADMIN email..."
                        className="vt-input flex-1 min-w-[220px]"
                      />
                      <button
                        type="button"
                        onClick={() => handleIssueOrgAdminInvite(org.id)}
                        className="vt-btn-primary text-xs"
                      >
                        GENERATE INVITE LINK
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: API KEYS & AUDIT TRAIL */}
      {activeTab === "keys_audit" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-3">
            <h2 className="vt-mono-label text-vt-green">
              Partner API Keys (Emergency Kill-Switch)
            </h2>
            {apiKeys.length === 0 ? (
              <p className="text-sm text-vt-muted">No partner API keys issued yet.</p>
            ) : (
              apiKeys.map((k) => (
                <div
                  key={k.id}
                  className="rounded-ledger border border-vt-frame p-3 text-xs space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-vt-white">
                      {k.keyPrefix}_*** ({k.label})
                    </span>
                    <span className="font-mono uppercase text-[10px]">
                      {k.revokedAt ? "REVOKED" : `${k.requestCount} calls`}
                    </span>
                  </div>
                  <p className="text-vt-muted">
                    Org: {k.organizationName ?? k.organizationId} | Scopes:{" "}
                    {k.scopes.join(", ")}
                  </p>
                  {isAdmin && !k.revokedAt && (
                    <button
                      type="button"
                      onClick={() => handleRevokeKey(k.id)}
                      className="rounded border border-red-400 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-red-700 hover:bg-red-50"
                    >
                      REVOKE KEY IMMEDIATELY
                    </button>
                  )}
                </div>
              ))
            )}
          </section>

          <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="vt-mono-label text-vt-green">
                Hash-Chained Governance Audit Log
              </h2>
              <ShieldCheck className="h-4 w-4 text-vt-green" />
            </div>
            <div className="max-h-[480px] overflow-y-auto space-y-2 pr-1">
              {auditEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-ledger border border-vt-frame/70 bg-vt-slate/40 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-vt-white">
                      #{ev.id} {ev.action}
                    </span>
                    <span className="font-mono text-[10px] text-vt-secondary">
                      {ev.actorType}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-vt-muted break-all">
                    {ev.entityTable} | SHA-256: {ev.eventHash.slice(0, 24)}...
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
