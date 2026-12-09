"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Copy,
  Download,
  Mail,
  Megaphone,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  ANNOUNCEMENT_SEVERITIES,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_TICKET_STATUSES,
  type AnnouncementSeverity,
  type SupportTicketStatus,
  type UserRole,
} from "@votetrace/shared";
import type {
  AdminUserDirectoryRow,
  EmailDeliveryLogRecord,
  GovernanceApprovalRecord,
  OnboardingAnalyticsPayload,
  PlatformSettingsRecord,
  SiteAnnouncementRecord,
  SupportReplyRecord,
  SupportTicketRecord,
} from "@/lib/super-admin-repo";
import type { LegalHoldRecord } from "@/lib/security-integrity-repo";

export function AdminGlobalSearchBar() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    users: Array<{ id: string; email: string | null; role: string }>;
    submissions: Array<{ id: string; evidence_reference_no: string; public_share_slug: string; status: string }>;
    discrepancies: Array<{ id: string; discrepancy_code: string; human_review_status: string }>;
    partners: Array<{ id: string; org_code: string; name: string; status: string }>;
    tickets: Array<{ id: string; ticket_code: string; subject: string; status: string }>;
    reports: Array<{ id: string; report_code: string; title: string; visibility: string }>;
  } | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("admin-global-search-input")?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function runSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) {
      setResults(null);
      return;
    }
    setLoading(true);
    const res = await fetch(`/api/v1/admin/search?q=${encodeURIComponent(query.trim())}`);
    setLoading(false);
    if (res.ok) setResults((await res.json()).data);
  }

  return (
    <div className="rounded-feature border border-vt-frame bg-white p-3.5">
      <form onSubmit={runSearch} className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vt-secondary" />
          <input
            id="admin-global-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Global Search (Ctrl+K): email, VTN-2027-*, DSC-2027-*, ORG-2027-*, TKT-2027-*, RPT-2027-*"
            className="vt-input w-full pl-9 text-xs"
          />
        </div>
        <button type="submit" disabled={loading} className="vt-btn-primary text-xs">
          {loading ? "SEARCHING..." : "SEARCH"}
        </button>
        {results && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults(null);
            }}
            className="vt-btn-outline text-xs"
          >
            CLEAR
          </button>
        )}
      </form>

      {results && (
        <div className="mt-3 grid gap-3 border-t border-vt-frame pt-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="vt-mono-label text-vt-green">Users ({results.users.length})</p>
            {results.users.map((u) => (
              <p key={u.id} className="mt-1 truncate text-vt-white">
                {u.email ?? u.id} ({u.role})
              </p>
            ))}
          </div>
          <div>
            <p className="vt-mono-label text-vt-green">Submissions ({results.submissions.length})</p>
            {results.submissions.map((s) => (
              <Link
                key={s.id}
                href={`/submissions/${s.public_share_slug}`}
                className="mt-1 block font-mono text-vt-green hover:underline"
              >
                {s.evidence_reference_no} ({s.status})
              </Link>
            ))}
          </div>
          <div>
            <p className="vt-mono-label text-vt-green">Discrepancies ({results.discrepancies.length})</p>
            {results.discrepancies.map((d) => (
              <Link
                key={d.id}
                href={`/discrepancies/${d.discrepancy_code}`}
                className="mt-1 block font-mono text-vt-green hover:underline"
              >
                {d.discrepancy_code} ({d.human_review_status})
              </Link>
            ))}
          </div>
          <div>
            <p className="vt-mono-label text-vt-green">Partners ({results.partners.length})</p>
            {results.partners.map((p) => (
              <p key={p.id} className="mt-1 text-vt-white">
                {p.name} ({p.org_code})
              </p>
            ))}
          </div>
          <div>
            <p className="vt-mono-label text-vt-green">Tickets ({results.tickets.length})</p>
            {results.tickets.map((t) => (
              <p key={t.id} className="mt-1 truncate text-vt-white">
                {t.ticket_code}: {t.subject}
              </p>
            ))}
          </div>
          <div>
            <p className="vt-mono-label text-vt-green">Briefings ({results.reports.length})</p>
            {results.reports.map((r) => (
              <Link
                key={r.id}
                href={`/reports/${r.report_code}`}
                className="mt-1 block font-mono text-vt-green hover:underline"
              >
                {r.report_code}: {r.title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminUsersGrowthTab({
  isAdmin,
  analytics,
  users,
  onRefresh,
  onMessage,
  onError,
}: {
  isAdmin: boolean;
  analytics: OnboardingAnalyticsPayload;
  users: AdminUserDirectoryRow[];
  onRefresh: () => Promise<void>;
  onMessage: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [filteredUsers, setFilteredUsers] = useState(users);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"ADMIN" | "AUDITOR">("ADMIN");
  const [inviteNote, setInviteNote] = useState("");
  const [generatedStaffInvite, setGeneratedStaffInvite] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    setFilteredUsers(users);
  }, [users]);

  async function handleSearchUsers(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/v1/admin/users?q=${encodeURIComponent(search.trim())}`);
    if (res.ok) setFilteredUsers((await res.json()).data);
  }

  async function handleCreateStaffInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviting(true);
    const res = await fetch("/api/v1/admin/staff-invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invitedEmail: inviteEmail,
        targetRole: inviteRole,
        note: inviteNote || null,
      }),
    });
    const json = await res.json();
    setInviting(false);
    if (!res.ok) {
      onError(json.error ?? "Failed creating staff invitation.");
      return;
    }
    const url = `${window.location.origin}${json.data.invitePath}`;
    setGeneratedStaffInvite(url);
    setInviteEmail("");
    setInviteNote("");
    onMessage(`Created 48-hour ${inviteRole} invite link (Email status: ${json.data.emailStatus}).`);
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    const res = await fetch(`/api/v1/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, reason: `Role set to ${role} via /admin` }),
    });
    const json = await res.json();
    if (!res.ok) {
      onError(json.error ?? "Role update failed.");
      return;
    }
    if (json.data?.pendingSecondAdmin) {
      onMessage(json.data.message);
    } else {
      onMessage(`Updated user role to ${role} and synced Auth JWT.`);
    }
    await onRefresh();
  }

  async function handleToggleActive(userId: string, nextActive: boolean) {
    const res = await fetch(`/api/v1/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isActive: nextActive,
        reason: nextActive ? "Reactivated via /admin" : "Suspended via /admin",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onError(json.error ?? "Account status update failed.");
      return;
    }
    onMessage(nextActive ? "Account reactivated." : "Account suspended.");
    await onRefresh();
  }

  async function handleNdpaAnonymize(userId: string, email: string | null) {
    if (
      !window.confirm(
        `NDPA 2023 Permanent Erasure: wipe PII for ${email ?? userId} while keeping anonymized Form EC8A records?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/v1/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ANONYMIZE_NDPA",
        reason: "NDPA 2023 account deletion request",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onError(json.error ?? "NDPA anonymization failed.");
      return;
    }
    onMessage("Account PII permanently anonymized per NDPA 2023.");
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      {/* Onboarding Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">Total Onboarded</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-vt-white">
            {analytics.totalUsers.toLocaleString()}
          </p>
          <p className="text-xs text-vt-muted">Active: {analytics.activeUsers}</p>
        </div>
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">New Signups</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-vt-green">
            +{analytics.signups24h} / 24h
          </p>
          <p className="text-xs text-vt-muted">
            7d: {analytics.signups7d} | 30d: {analytics.signups30d}
          </p>
        </div>
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">Saved PU Completion</p>
          <p className="mt-1 font-display text-2xl tabular-nums text-vt-white">
            {analytics.savedPuCompletionPct}%
          </p>
          <p className="text-xs text-vt-muted">
            {analytics.usersWithSavedPu} users ready
          </p>
        </div>
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">Auth Providers</p>
          <p className="mt-1 font-mono text-xs font-bold text-vt-white">
            GOOGLE: {analytics.byProvider.GOOGLE ?? 0} | EMAIL:{" "}
            {analytics.byProvider.EMAIL ?? 0}
          </p>
          <p className="mt-1 text-xs text-vt-muted">
            Verified emails: {analytics.verifiedEmails}
          </p>
        </div>
        <div className="rounded-feature border border-vt-frame bg-white p-4">
          <p className="vt-mono-label text-vt-secondary">Governance Team</p>
          <p className="mt-1 font-mono text-xs font-bold text-vt-white">
            ADMIN: {analytics.byRole.ADMIN ?? 0} | AUDITOR:{" "}
            {analytics.byRole.AUDITOR ?? 0}
          </p>
          <p className="mt-1 text-xs text-vt-muted">
            Reviewers: {analytics.byRole.INDEPENDENT_REVIEWER ?? 0}
          </p>
        </div>
      </div>

      {/* Invite New Admin / Auditor Card */}
      {isAdmin && (
        <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              Add New Admin or Auditor (48-Hour Single-Use SHA-256 Invite)
            </h2>
          </div>
          <form onSubmit={handleCreateStaffInvite} className="grid gap-3 sm:grid-cols-4">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@votetrace.ng"
              className="vt-input sm:col-span-2"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as "ADMIN" | "AUDITOR")}
              className="vt-input vt-select"
            >
              <option value="ADMIN">ADMIN (Full Governance)</option>
              <option value="AUDITOR">AUDITOR (Read-Only Oversight)</option>
            </select>
            <button type="submit" disabled={inviting} className="vt-btn-primary text-xs">
              {inviting ? "ISSUING..." : "INVITE STAFF"}
            </button>
          </form>
          {generatedStaffInvite && (
            <div className="rounded-ledger border border-vt-green bg-emerald-50 p-3 text-xs space-y-2">
              <p className="font-mono font-bold uppercase text-emerald-900">
                Single-Use Staff Onboarding Link
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="break-all rounded bg-white px-2 py-1 border border-emerald-200">
                  {generatedStaffInvite}
                </code>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(generatedStaffInvite)}
                  className="vt-btn-outline inline-flex items-center gap-1 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  COPY
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 37-State Recruitment Gap Heatmap */}
      <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="vt-mono-label text-vt-green">
              36 States + FCT Onboarding &amp; Recruitment Gap Heatmap
            </h2>
            <p className="text-xs text-vt-muted">
              Sorted by lowest citizen coverage first to guide pre-election recruitment.
            </p>
          </div>
          <a
            href="/api/v1/admin/analytics/onboarding?format=csv"
            className="vt-btn-outline inline-flex items-center gap-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            EXPORT GAPS CSV
          </a>
        </div>
        <div className="max-h-[300px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-vt-frame font-mono uppercase text-vt-secondary">
                <th className="py-2 pr-3">State</th>
                <th className="py-2 pr-3">Zone</th>
                <th className="py-2 pr-3">Official PUs</th>
                <th className="py-2 pr-3">Onboarded Citizens</th>
                <th className="py-2 pr-3">Reviewers</th>
                <th className="py-2">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vt-frame/60 tabular-nums">
              {analytics.stateGaps.map((row) => (
                <tr key={row.stateId}>
                  <td className="py-2 pr-3 font-medium text-vt-white">{row.stateName}</td>
                  <td className="py-2 pr-3 text-vt-muted">{row.geopoliticalZone}</td>
                  <td className="py-2 pr-3">{row.officialPuCount.toLocaleString()}</td>
                  <td className="py-2 pr-3 font-bold text-vt-white">{row.onboardedUsers}</td>
                  <td className="py-2 pr-3">{row.activeReviewers}</td>
                  <td className="py-2">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        row.priorityTier === "CRITICAL_GAP"
                          ? "bg-red-100 text-red-800"
                          : row.priorityTier === "LOW_COVERAGE"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-emerald-100 text-emerald-900"
                      }`}
                    >
                      {row.priorityTier}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Searchable User Directory */}
      <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              User Directory &amp; Role Management ({filteredUsers.length})
            </h2>
          </div>
          <form onSubmit={handleSearchUsers} className="flex gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by email..."
              className="vt-input text-xs"
            />
            <button type="submit" className="vt-btn-outline text-xs">
              FILTER
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-vt-frame font-mono uppercase text-vt-secondary">
                <th className="py-2 pr-3">User</th>
                <th className="py-2 pr-3">Auth / PU</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Status</th>
                {isAdmin && <th className="py-2">Governance Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-vt-frame/60">
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-medium text-vt-white">{u.displayName}</p>
                    <p className="font-mono text-[11px] text-vt-muted">{u.email ?? u.id}</p>
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-vt-secondary">
                    {u.authProvider} | {u.primaryPuCode ?? "No PU"}
                  </td>
                  <td className="py-2.5 pr-3">
                    {isAdmin ? (
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        className="vt-input vt-select text-xs py-1"
                      >
                        {["CITIZEN", "VERIFIED_REPORTER", "INDEPENDENT_REVIEWER", "AUDITOR", "ADMIN"].map(
                          (r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          )
                        )}
                      </select>
                    ) : (
                      <span className="font-mono font-bold">{u.role}</span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[11px]">
                    {u.isActive ? (
                      <span className="text-vt-green font-bold">ACTIVE</span>
                    ) : (
                      <span className="text-red-700 font-bold">SUSPENDED</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td className="py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(u.id, !u.isActive)}
                          className="rounded border border-vt-frame px-2 py-1 font-mono text-[10px] font-bold uppercase hover:bg-vt-slate"
                        >
                          {u.isActive ? "SUSPEND" : "REACTIVATE"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNdpaAnonymize(u.id, u.email)}
                          className="rounded border border-red-300 px-2 py-1 font-mono text-[10px] font-bold uppercase text-red-700 hover:bg-red-50"
                        >
                          NDPA ERASE
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function AdminInboxTab({
  isAdmin,
  tickets,
  emailLogs,
  brevoConfigured,
  allowedSenders,
  onRefresh,
  onMessage,
  onError,
}: {
  isAdmin: boolean;
  tickets: SupportTicketRecord[];
  emailLogs: EmailDeliveryLogRecord[];
  brevoConfigured: boolean;
  allowedSenders: string[];
  onRefresh: () => Promise<void>;
  onMessage: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketRecord | null>(
    tickets[0] ?? null
  );
  const [replies, setReplies] = useState<SupportReplyRecord[]>([]);
  const [replyBody, setReplyBody] = useState("");
  const [fromEmail, setFromEmail] = useState(
    allowedSenders[0] || "admin@votetrace.ng"
  );
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [sending, setSending] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [composeFromEmail, setComposeFromEmail] = useState(
    allowedSenders[0] || "admin@votetrace.ng"
  );
  const [composeToEmail, setComposeToEmail] = useState("");
  const [composeToName, setComposeToName] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [composing, setComposing] = useState(false);

  async function handleComposeSend(e: React.FormEvent) {
    e.preventDefault();
    if (!composeToEmail.trim() || !composeSubject.trim() || !composeBody.trim()) {
      return;
    }
    setComposing(true);
    const res = await fetch("/api/v1/admin/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fromEmail: composeFromEmail,
        toEmail: composeToEmail,
        toName: composeToName || null,
        subject: composeSubject,
        body: composeBody,
        trackAsThread: true,
      }),
    });
    const json = await res.json();
    setComposing(false);
    if (!res.ok) {
      onError(json.error ?? "Failed sending outbound email.");
      return;
    }
    const statusLabel = json.data?.emailResult?.status ?? "SENT";
    const refLabel = json.data?.ticketCode ? ` | Thread ${json.data.ticketCode}` : "";
    onMessage(`Outbound email processed via Brevo (status: ${statusLabel}${refLabel}).`);
    setComposeToEmail("");
    setComposeToName("");
    setComposeSubject("");
    setComposeBody("");
    setShowCompose(false);
    await onRefresh();
  }

  useEffect(() => {
    if (!selectedTicket) {
      setReplies([]);
      return;
    }
    fetch(`/api/v1/admin/tickets/${selectedTicket.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.data) setReplies(j.data);
      });
  }, [selectedTicket]);

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket || !replyBody.trim()) return;
    setSending(true);
    const res = await fetch(`/api/v1/admin/tickets/${selectedTicket.id}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: replyBody, isInternalNote, fromEmail }),
    });
    const json = await res.json();
    setSending(false);
    if (!res.ok) {
      onError(json.error ?? "Failed sending reply.");
      return;
    }
    setReplyBody("");
    onMessage(
      isInternalNote
        ? "Internal staff note saved."
        : `Reply logged (Brevo delivery status: ${json.data.deliveryStatus}).`
    );
    const repRes = await fetch(`/api/v1/admin/tickets/${selectedTicket.id}`);
    if (repRes.ok) setReplies((await repRes.json()).data);
    await onRefresh();
  }

  async function handleStatusChange(ticketId: string, status: SupportTicketStatus) {
    const res = await fetch(`/api/v1/admin/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      onMessage(`Ticket marked ${status}.`);
      await onRefresh();
    }
  }

  async function handleRetryEmail(logId: string) {
    const res = await fetch(`/api/v1/admin/emails/${logId}/retry`, { method: "POST" });
    const json = await res.json();
    if (!res.ok) {
      onError(json.error ?? "Email retry failed.");
      return;
    }
    onMessage(`Email retry finished with status: ${json.data.status}`);
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      {!brevoConfigured && (
        <div className="rounded-feature border border-amber-400 bg-amber-50 p-3.5 text-xs text-amber-950">
          <strong>Brevo Email API Note:</strong> Add <code>BREVO_API_KEY</code> in
          Dokploy environment variables to dispatch live email replies from{" "}
          <code>admin@votetrace.ng</code>. Replies are still saved and can be retried
          in 1 click once the key is added.
        </div>
      )}

      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-feature border border-vt-frame bg-white px-4 py-3">
          <div className="text-xs text-vt-secondary">
            <span className="font-mono font-bold uppercase text-vt-green">
              Two-Way Mailroom
            </span>{" "}
            Send new outbound emails via Brevo or reply to incoming contact and forwarded @votetrace.ng threads.
          </div>
          <button
            type="button"
            onClick={() => setShowCompose((prev) => !prev)}
            className="vt-btn-primary inline-flex items-center gap-1.5 text-xs"
          >
            <Mail className="h-3.5 w-3.5" />
            {showCompose ? "Close Composer" : "Compose New Email"}
          </button>
        </div>
      )}

      {isAdmin && showCompose && (
        <form
          onSubmit={handleComposeSend}
          className="rounded-feature border border-vt-green/50 bg-white p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-vt-frame pb-2.5">
            <h3 className="vt-mono-label text-vt-green">
              Compose New Outbound Email (Brevo)
            </h3>
            <span className="font-mono text-[11px] text-vt-secondary">
              Logged &amp; threaded automatically in Inbox
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="compose-from" className="vt-mono-label text-vt-secondary">
                Send From
              </label>
              <select
                id="compose-from"
                value={composeFromEmail}
                onChange={(e) => setComposeFromEmail(e.target.value)}
                className="vt-input vt-select mt-1 w-full text-xs"
              >
                {allowedSenders.map((addr) => (
                  <option key={addr} value={addr}>
                    {addr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="compose-to-email" className="vt-mono-label text-vt-secondary">
                To Email *
              </label>
              <input
                id="compose-to-email"
                type="email"
                required
                value={composeToEmail}
                onChange={(e) => setComposeToEmail(e.target.value)}
                placeholder="partner@organization.org"
                className="vt-input mt-1 w-full text-xs"
              />
            </div>
            <div>
              <label htmlFor="compose-to-name" className="vt-mono-label text-vt-secondary">
                Recipient Name
              </label>
              <input
                id="compose-to-name"
                type="text"
                value={composeToName}
                onChange={(e) => setComposeToName(e.target.value)}
                placeholder="Programs Team (Optional)"
                className="vt-input mt-1 w-full text-xs"
              />
            </div>
          </div>
          <div>
            <label htmlFor="compose-subject" className="vt-mono-label text-vt-secondary">
              Subject *
            </label>
            <input
              id="compose-subject"
              type="text"
              required
              minLength={2}
              value={composeSubject}
              onChange={(e) => setComposeSubject(e.target.value)}
              placeholder="Nigeria 2027 Election Transparency Partnership"
              className="vt-input mt-1 w-full text-xs"
            />
          </div>
          <div>
            <label htmlFor="compose-body" className="vt-mono-label text-vt-secondary">
              Message Body *
            </label>
            <textarea
              id="compose-body"
              required
              rows={5}
              value={composeBody}
              onChange={(e) => setComposeBody(e.target.value)}
              placeholder="Write your official VoteTrace Nigeria email message..."
              className="vt-input mt-1 w-full text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCompose(false)}
              className="vt-btn-secondary text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={composing}
              className="vt-btn-primary inline-flex items-center gap-1.5 text-xs"
            >
              <Send className="h-3.5 w-3.5" />
              {composing ? "Sending..." : "Send Email"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-feature border border-vt-frame bg-white p-4 lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="vt-mono-label text-vt-green">
              Incoming Messages ({tickets.length})
            </h2>
            <Link href="/contact" className="font-mono text-[11px] text-vt-green underline">
              Public /contact Form
            </Link>
          </div>
          {tickets.length === 0 ? (
            <p className="text-sm text-vt-muted">No support or observer messages yet.</p>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto">
              {tickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTicket(t)}
                  className={`w-full rounded-ledger border p-3 text-left text-xs transition-colors ${
                    selectedTicket?.id === t.id
                      ? "border-vt-green bg-vt-mint-tint/50"
                      : "border-vt-frame hover:bg-vt-slate/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-vt-green">
                      {t.ticketCode}
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] uppercase border border-vt-frame">
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-sm font-bold text-vt-white truncate">
                    {t.subject}
                  </p>
                  <p className="mt-0.5 text-[11px] text-vt-muted truncate">
                    {t.senderName} ({t.senderEmail}) | {t.priority}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-feature border border-vt-frame bg-white p-5 lg:col-span-7 space-y-4">
          {!selectedTicket ? (
            <p className="text-sm text-vt-muted">Select a message from the left to inspect and reply.</p>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-vt-frame pb-3">
                <div>
                  <span className="font-mono text-[11px] uppercase text-vt-green">
                    {selectedTicket.ticketCode} | {SUPPORT_CATEGORY_LABELS[selectedTicket.category]}
                  </span>
                  <h3 className="mt-1 font-sans text-lg font-bold text-vt-white">
                    {selectedTicket.subject}
                  </h3>
                  <p className="text-xs text-vt-secondary">
                    From: {selectedTicket.senderName} &lt;{selectedTicket.senderEmail}&gt;
                    {selectedTicket.organizationName
                      ? ` | Org: ${selectedTicket.organizationName}`
                      : ""}
                  </p>
                </div>
                {isAdmin && (
                  <select
                    value={selectedTicket.status}
                    onChange={(e) =>
                      handleStatusChange(
                        selectedTicket.id,
                        e.target.value as SupportTicketStatus
                      )
                    }
                    className="vt-input vt-select text-xs"
                  >
                    {SUPPORT_TICKET_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="rounded-ledger border border-vt-frame bg-vt-slate/40 p-4 text-sm whitespace-pre-wrap text-vt-white">
                {selectedTicket.messageBody}
              </div>

              {replies.length > 0 && (
                <div className="space-y-2">
                  {replies.map((r) => (
                    <div
                      key={r.id}
                      className={`rounded-ledger border p-3 text-xs ${
                        r.isInternalNote
                          ? "border-amber-300 bg-amber-50/60"
                          : "border-vt-green/40 bg-emerald-50/40"
                      }`}
                    >
                      <div className="flex justify-between font-mono text-[10px] uppercase text-vt-secondary">
                        <span>
                          {r.authorName} ({r.isInternalNote ? "INTERNAL NOTE" : `EMAIL: ${r.deliveryStatus}`})
                        </span>
                        <span>{new Date(r.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm text-vt-white">
                        {r.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {isAdmin && (
                <form onSubmit={handleSendReply} className="space-y-3 border-t border-vt-frame pt-3">
                  {!isInternalNote && (
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="inbox-from-email"
                        className="vt-mono-label text-vt-secondary"
                      >
                        Send From
                      </label>
                      <select
                        id="inbox-from-email"
                        value={fromEmail}
                        onChange={(e) => setFromEmail(e.target.value)}
                        className="vt-input vt-select text-xs"
                      >
                        {allowedSenders.map((addr) => (
                          <option key={addr} value={addr}>
                            {addr}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <textarea
                    required
                    rows={3}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Write your reply or internal staff note..."
                    className="vt-input w-full"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-xs text-vt-white">
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={(e) => setIsInternalNote(e.target.checked)}
                      />
                      Internal staff note only (do not email sender)
                    </label>
                    <button
                      type="submit"
                      disabled={sending}
                      className="vt-btn-primary inline-flex items-center gap-1.5 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {sending
                        ? "SENDING..."
                        : isInternalNote
                        ? "SAVE INTERNAL NOTE"
                        : "SEND EMAIL REPLY"}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </section>
      </div>

      {/* Outbound Email Delivery & Retry Log */}
      <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-vt-green" />
          <h2 className="vt-mono-label text-vt-green">
            Outbound Brevo Email Delivery Log ({emailLogs.length})
          </h2>
        </div>
        {emailLogs.length === 0 ? (
          <p className="text-xs text-vt-muted">No outbound emails logged yet.</p>
        ) : (
          <div className="space-y-2">
            {emailLogs.slice(0, 15).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-ledger border border-vt-frame px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-medium text-vt-white">
                    {log.subject} <span className="text-vt-muted">({log.recipientEmail})</span>
                  </p>
                  <p className="font-mono text-[10px] text-vt-secondary">
                    {log.templateCategory} | Status: {log.status} | Attempts: {log.attemptCount}
                    {log.errorMessage ? ` | ${log.errorMessage}` : ""}
                  </p>
                </div>
                {isAdmin && log.status !== "SENT" && (
                  <button
                    type="button"
                    onClick={() => handleRetryEmail(log.id)}
                    className="vt-btn-outline inline-flex items-center gap-1 text-xs"
                  >
                    <RefreshCw className="h-3 w-3" />
                    RETRY SEND
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function AdminTrustSafetyTab({
  isAdmin,
  settings,
  approvals,
  legalHolds,
  anomalies,
  onRefresh,
  onMessage,
  onError,
}: {
  isAdmin: boolean;
  settings: PlatformSettingsRecord;
  approvals: GovernanceApprovalRecord[];
  legalHolds: LegalHoldRecord[];
  anomalies: { bursts: Array<{ kind: string; entityId: string; countLast15m: number }> };
  onRefresh: () => Promise<void>;
  onMessage: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [holdScope, setHoldScope] = useState<"SUBMISSION" | "POLLING_UNIT" | "ELECTION">("SUBMISSION");
  const [holdScopeId, setHoldScopeId] = useState("");
  const [holdReason, setHoldReason] = useState("");
  const [holdCaseRef, setHoldCaseRef] = useState("");

  async function toggleSetting(patch: Record<string, unknown>, label: string) {
    const res = await fetch("/api/v1/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!res.ok) {
      onError(json.error ?? "Failed updating platform setting.");
      return;
    }
    onMessage(`Updated ${label}.`);
    await onRefresh();
  }

  async function handleCosign(id: string, decision: "APPROVED" | "REJECTED") {
    const res = await fetch(`/api/v1/admin/approvals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    const json = await res.json();
    if (!res.ok) {
      onError(json.error ?? "Co-sign failed.");
      return;
    }
    onMessage(`Four-Eyes approval ${decision.toLowerCase()}.`);
    await onRefresh();
  }

  async function handleCreateHold(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/legal-holds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scope: holdScope,
        scopeId: holdScopeId.trim(),
        reason: holdReason.trim(),
        authorityReference: holdCaseRef.trim() || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onError(json.error ?? "Failed placing legal hold.");
      return;
    }
    setHoldScopeId("");
    setHoldReason("");
    setHoldCaseRef("");
    onMessage("Court legal hold placed and logged to audit_events.");
    await onRefresh();
  }

  async function handleReleaseHold(id: string) {
    const res = await fetch(`/api/v1/admin/legal-holds/${id}/release`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ releaseReason: "Released via /admin Trust & Safety Console" }),
    });
    if (res.ok) {
      onMessage("Legal hold released.");
      await onRefresh();
    }
  }

  return (
    <div className="space-y-6">
      {/* Circuit Breakers & Four-Eyes Toggle */}
      <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-700" />
          <h2 className="vt-mono-label text-vt-green">
            Election-Day Circuit Breakers &amp; Four-Eyes Governance
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-ledger border border-vt-frame p-4 space-y-2">
            <p className="font-mono text-xs font-bold uppercase text-vt-white">
              Emergency Read-Only Mode (Pause Submissions)
            </p>
            <p className="text-xs text-vt-muted">
              Status: <strong>{settings.submissionsPaused ? "PAUSED" : "LIVE"}</strong>
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  toggleSetting(
                    { submissionsPaused: !settings.submissionsPaused },
                    "submission circuit breaker"
                  )
                }
                className={
                  settings.submissionsPaused
                    ? "vt-btn-primary text-xs"
                    : "rounded border border-amber-500 px-3 py-1.5 font-mono text-xs font-bold uppercase text-amber-800 hover:bg-amber-50"
                }
              >
                {settings.submissionsPaused ? "RESUME SUBMISSIONS" : "PAUSE SUBMISSIONS"}
              </button>
            )}
          </div>

          <div className="rounded-ledger border border-vt-frame p-4 space-y-2">
            <p className="font-mono text-xs font-bold uppercase text-vt-white">
              Registration Throttle (Anti-Bot Pause)
            </p>
            <p className="text-xs text-vt-muted">
              Status: <strong>{settings.registrationsPaused ? "PAUSED" : "OPEN"}</strong>
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  toggleSetting(
                    { registrationsPaused: !settings.registrationsPaused },
                    "registration circuit breaker"
                  )
                }
                className="vt-btn-outline text-xs"
              >
                {settings.registrationsPaused ? "REOPEN SIGNUPS" : "PAUSE NEW SIGNUPS"}
              </button>
            )}
          </div>

          <div className="rounded-ledger border border-vt-frame p-4 space-y-2">
            <p className="font-mono text-xs font-bold uppercase text-vt-white">
              Four-Eyes (2-Admin) Approval Mode
            </p>
            <p className="text-xs text-vt-muted">
              Status:{" "}
              <strong>{settings.requireDualAdminApproval ? "ENABLED" : "SINGLE ADMIN"}</strong>
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  toggleSetting(
                    { requireDualAdminApproval: !settings.requireDualAdminApproval },
                    "Four-Eyes dual-admin mode"
                  )
                }
                className="vt-btn-outline text-xs"
              >
                {settings.requireDualAdminApproval ? "DISABLE 4-EYES" : "ENABLE 4-EYES"}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Four-Eyes Pending Approvals + Anomaly Detector */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-3">
          <h2 className="vt-mono-label text-vt-green">
            Four-Eyes Co-Sign Queue ({approvals.filter((a) => a.status === "PENDING").length} Pending)
          </h2>
          {approvals.length === 0 ? (
            <p className="text-xs text-vt-muted">No pending dual-admin approvals.</p>
          ) : (
            approvals.map((a) => (
              <div key={a.id} className="rounded-ledger border border-vt-frame p-3 text-xs space-y-2">
                <div className="flex justify-between font-mono font-bold">
                  <span>{a.actionType}</span>
                  <span>{a.status}</span>
                </div>
                <p className="text-vt-muted">{a.reason}</p>
                {isAdmin && a.status === "PENDING" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCosign(a.id, "APPROVED")}
                      className="vt-btn-primary text-xs"
                    >
                      CO-SIGN APPROVE
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCosign(a.id, "REJECTED")}
                      className="vt-btn-outline text-xs"
                    >
                      REJECT
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </section>

        <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-700" />
            <h2 className="vt-mono-label text-vt-green">
              Submission Burst &amp; Spam Anomaly Detector (15m Window)
            </h2>
          </div>
          {anomalies.bursts.length === 0 ? (
            <p className="text-xs text-vt-green flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" />
              No abnormal submission bursts detected in the last 15 minutes.
            </p>
          ) : (
            anomalies.bursts.map((b) => (
              <div
                key={`${b.kind}-${b.entityId}`}
                className="rounded-ledger border border-amber-400 bg-amber-50 p-3 text-xs"
              >
                <strong>{b.kind}</strong>: {b.entityId} ({b.countLast15m} submissions in 15m)
              </div>
            ))
          )}
        </section>
      </div>

      {/* Court Legal Holds Manager */}
      <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-4">
        <h2 className="vt-mono-label text-vt-green">
          Court Legal Holds Console ({legalHolds.filter((h) => !h.releasedAt).length} Active)
        </h2>
        {isAdmin && (
          <form onSubmit={handleCreateHold} className="grid gap-3 sm:grid-cols-4">
            <select
              value={holdScope}
              onChange={(e) =>
                setHoldScope(e.target.value as "SUBMISSION" | "POLLING_UNIT" | "ELECTION")
              }
              className="vt-input vt-select"
            >
              <option value="SUBMISSION">SUBMISSION</option>
              <option value="POLLING_UNIT">POLLING_UNIT</option>
              <option value="ELECTION">ELECTION</option>
            </select>
            <input
              required
              value={holdScopeId}
              onChange={(e) => setHoldScopeId(e.target.value)}
              placeholder="Target UUID..."
              className="vt-input"
            />
            <input
              value={holdCaseRef}
              onChange={(e) => setHoldCaseRef(e.target.value)}
              placeholder="Tribunal Case Ref (optional)"
              className="vt-input"
            />
            <input
              required
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
              placeholder="Legal hold reason..."
              className="vt-input sm:col-span-3"
            />
            <button type="submit" className="vt-btn-primary text-xs">
              PLACE LEGAL HOLD
            </button>
          </form>
        )}
        <div className="space-y-2">
          {legalHolds.slice(0, 10).map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-ledger border border-vt-frame px-3 py-2 text-xs"
            >
              <div>
                <p className="font-mono font-bold text-vt-white">
                  {h.scope} | {h.scopeId} {h.authorityReference ? `(${h.authorityReference})` : ""}
                </p>
                <p className="text-vt-muted">{h.reason}</p>
              </div>
              {isAdmin && !h.releasedAt ? (
                <button
                  type="button"
                  onClick={() => handleReleaseHold(h.id)}
                  className="vt-btn-outline text-xs"
                >
                  RELEASE HOLD
                </button>
              ) : (
                <span className="font-mono text-[10px] uppercase text-vt-secondary">
                  {h.releasedAt ? "RELEASED" : "ACTIVE"}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AdminBroadcastsTab({
  isAdmin,
  announcements,
  onRefresh,
  onMessage,
  onError,
}: {
  isAdmin: boolean;
  announcements: SiteAnnouncementRecord[];
  onRefresh: () => Promise<void>;
  onMessage: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState<AnnouncementSeverity>("INFO");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaHref, setCtaHref] = useState("");

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        message,
        severity,
        ctaLabel: ctaLabel || null,
        ctaHref: ctaHref || null,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onError(json.error ?? "Failed publishing broadcast banner.");
      return;
    }
    setTitle("");
    setMessage("");
    setCtaLabel("");
    setCtaHref("");
    onMessage("Live site-wide civic announcement published.");
    await onRefresh();
  }

  async function handleToggle(id: string, isActive: boolean) {
    const res = await fetch(`/api/v1/admin/announcements/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      onMessage(isActive ? "Announcement activated." : "Announcement deactivated.");
      await onRefresh();
    }
  }

  return (
    <div className="space-y-6">
      {isAdmin && (
        <form
          onSubmit={handlePublish}
          className="rounded-feature border border-vt-frame bg-white p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              Publish Live Site-Wide Civic Broadcast Banner
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short banner headline..."
              className="vt-input sm:col-span-2"
            />
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as AnnouncementSeverity)}
              className="vt-input vt-select"
            >
              {ANNOUNCEMENT_SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <textarea
              required
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Banner message shown across votetrace.ng..."
              className="vt-input sm:col-span-3"
            />
            <input
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="Optional CTA Label (e.g. Learn More)"
              className="vt-input"
            />
            <input
              value={ctaHref}
              onChange={(e) => setCtaHref(e.target.value)}
              placeholder="Optional Link (e.g. /partners)"
              className="vt-input"
            />
            <button type="submit" className="vt-btn-primary text-xs">
              PUBLISH BANNER
            </button>
          </div>
        </form>
      )}

      <section className="rounded-feature border border-vt-frame bg-white p-5 space-y-3">
        <h2 className="vt-mono-label text-vt-green">
          Broadcast History ({announcements.length})
        </h2>
        {announcements.length === 0 ? (
          <p className="text-xs text-vt-muted">No site announcements published yet.</p>
        ) : (
          announcements.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-ledger border border-vt-frame p-3 text-xs"
            >
              <div>
                <p className="font-bold text-vt-white">
                  [{a.severity}] {a.title}
                </p>
                <p className="text-vt-muted">{a.message}</p>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleToggle(a.id, !a.isActive)}
                  className="vt-btn-outline text-xs"
                >
                  {a.isActive ? "DEACTIVATE" : "ACTIVATE"}
                </button>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}
