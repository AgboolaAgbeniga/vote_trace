import crypto from "node:crypto";
import {
  ANNOUNCEMENT_SEVERITIES,
  deriveDefaultTicketPriority,
  evaluateDualAdminCosign,
  evaluateLastAdminGuard,
  SUPPORT_TICKET_CATEGORIES,
  SUPPORT_TICKET_STATUSES,
  type AnnouncementSeverity,
  type GovernanceApprovalAction,
  type SupportTicketCategory,
  type SupportTicketPriority,
  type SupportTicketStatus,
  type UserRole,
} from "@votetrace/shared";
import { electoralRepo } from "@/lib/electoral-repo";
import {
  getAllowedBrevoSenders,
  isBrevoApiConfigured,
  sendTransactionalEmail,
} from "@/lib/email-service";
import {
  canAccessAdminControlRoom,
  canMutateGovernance,
  governanceRepo,
} from "@/lib/governance-repo";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function generateTicketCode(): string {
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `TKT-2027-${rand}`;
}

function isMissingRelation(err: { message?: string; code?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message ?? "").toLowerCase();
  return (
    err.code === "42P01" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("schema cache")
  );
}

async function appendAudit(params: {
  actorUserId?: string | null;
  actorType: string;
  entityTable: string;
  entityId: string;
  action: string;
  previousState?: Record<string, unknown> | null;
  newState?: Record<string, unknown> | null;
}) {
  if (!isSupabaseServiceRoleConfigured()) return;
  const admin = createSupabaseAdminClient();
  await admin.from("audit_events").insert({
    actor_user_id: params.actorUserId ?? null,
    actor_type: params.actorType,
    entity_table: params.entityTable,
    entity_id: params.entityId,
    action: params.action,
    previous_state: params.previousState ?? null,
    new_state: params.newState ?? null,
    event_hash: "0".repeat(64),
  });
}

export interface OnboardingStateGapRow {
  stateId: number;
  stateName: string;
  geopoliticalZone: string;
  officialPuCount: number;
  onboardedUsers: number;
  activeReviewers: number;
  priorityTier: "CRITICAL_GAP" | "LOW_COVERAGE" | "ACTIVE";
}

export interface OnboardingAnalyticsPayload {
  totalUsers: number;
  activeUsers: number;
  signups24h: number;
  signups7d: number;
  signups30d: number;
  verifiedEmails: number;
  usersWithSavedPu: number;
  savedPuCompletionPct: number;
  byProvider: Record<string, number>;
  byRole: Record<string, number>;
  stateGaps: OnboardingStateGapRow[];
}

export interface AdminUserDirectoryRow {
  id: string;
  email: string | null;
  phone: string | null;
  displayName: string;
  authProvider: string;
  role: UserRole;
  isActive: boolean;
  emailVerifiedAt: string | null;
  submissionCount: number;
  primaryPuCode: string | null;
  createdAt: string;
}

export interface SupportTicketRecord {
  id: string;
  ticketCode: string;
  category: SupportTicketCategory;
  senderName: string;
  senderEmail: string;
  organizationName: string | null;
  subject: string;
  messageBody: string;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  assignedAdminId: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

export interface SupportReplyRecord {
  id: string;
  ticketId: string;
  authorUserId: string;
  authorName: string;
  isInternalNote: boolean;
  body: string;
  deliveryStatus: string;
  brevoMessageId: string | null;
  createdAt: string;
}

export interface SiteAnnouncementRecord {
  id: string;
  title: string;
  message: string;
  severity: AnnouncementSeverity;
  ctaLabel: string | null;
  ctaHref: string | null;
  isActive: boolean;
  startsAt: string;
  endsAt: string | null;
  createdAt: string;
}

export interface PlatformSettingsRecord {
  submissionsPaused: boolean;
  submissionsPauseReason: string | null;
  registrationsPaused: boolean;
  registrationsPauseReason: string | null;
  requireDualAdminApproval: boolean;
  updatedAt: string | null;
  brevoApiConfigured: boolean;
  allowedSenders: string[];
  migration0010Ready: boolean;
}

export interface GovernanceApprovalRecord {
  id: string;
  actionType: GovernanceApprovalAction;
  targetEntityTable: string;
  targetEntityId: string;
  payload: Record<string, unknown>;
  reason: string;
  requestedBy: string;
  approvedBy: string | null;
  status: string;
  decisionNotes: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface EmailDeliveryLogRecord {
  id: string;
  recipientEmail: string;
  subject: string;
  templateCategory: string;
  status: string;
  providerMessageId: string | null;
  errorMessage: string | null;
  attemptCount: number;
  createdAt: string;
}

export const superAdminRepo = {
  async getPlatformSettings(): Promise<PlatformSettingsRecord> {
    const fallback: PlatformSettingsRecord = {
      submissionsPaused: false,
      submissionsPauseReason: null,
      registrationsPaused: false,
      registrationsPauseReason: null,
      requireDualAdminApproval: false,
      updatedAt: null,
      brevoApiConfigured: isBrevoApiConfigured(),
      allowedSenders: getAllowedBrevoSenders(),
      migration0010Ready: false,
    };
    if (!isSupabaseServiceRoleConfigured()) return fallback;
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("platform_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      if (isMissingRelation(error)) return fallback;
      return { ...fallback, migration0010Ready: true };
    }
    if (!data) return { ...fallback, migration0010Ready: true };

    return {
      submissionsPaused: Boolean(data.submissions_paused),
      submissionsPauseReason: data.submissions_pause_reason
        ? String(data.submissions_pause_reason)
        : null,
      registrationsPaused: Boolean(data.registrations_paused),
      registrationsPauseReason: data.registrations_pause_reason
        ? String(data.registrations_pause_reason)
        : null,
      requireDualAdminApproval: Boolean(data.require_dual_admin_approval),
      updatedAt: data.updated_at ? String(data.updated_at) : null,
      brevoApiConfigured: isBrevoApiConfigured(),
      allowedSenders: getAllowedBrevoSenders(),
      migration0010Ready: true,
    };
  },

  async updatePlatformSettings(params: {
    actorUserId: string;
    actorRole: string;
    submissionsPaused?: boolean;
    submissionsPauseReason?: string | null;
    registrationsPaused?: boolean;
    registrationsPauseReason?: string | null;
    requireDualAdminApproval?: boolean;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    const admin = createSupabaseAdminClient();
    const prev = await this.getPlatformSettings();

    const patch: Record<string, unknown> = {
      id: 1,
      updated_by: params.actorUserId,
      updated_at: new Date().toISOString(),
    };
    if (typeof params.submissionsPaused === "boolean") {
      patch.submissions_paused = params.submissionsPaused;
      patch.submissions_pause_reason = params.submissionsPaused
        ? params.submissionsPauseReason?.trim() || "Emergency read-only maintenance"
        : null;
    }
    if (typeof params.registrationsPaused === "boolean") {
      patch.registrations_paused = params.registrationsPaused;
      patch.registrations_pause_reason = params.registrationsPaused
        ? params.registrationsPauseReason?.trim() || "Temporary registration throttle"
        : null;
    }
    if (typeof params.requireDualAdminApproval === "boolean") {
      patch.require_dual_admin_approval = params.requireDualAdminApproval;
    }

    const { error } = await admin
      .from("platform_settings")
      .upsert(patch, { onConflict: "id" });
    if (error) throw new Error(error.message);

    await appendAudit({
      actorUserId: params.actorUserId,
      actorType: params.actorRole,
      entityTable: "platform_settings",
      entityId: "1",
      action: "PLATFORM_SETTINGS_UPDATED",
      previousState: {
        submissionsPaused: prev.submissionsPaused,
        registrationsPaused: prev.registrationsPaused,
        requireDualAdminApproval: prev.requireDualAdminApproval,
      },
      newState: patch,
    });

    return this.getPlatformSettings();
  },

  async getOnboardingAnalytics(actorRole: string): Promise<OnboardingAnalyticsPayload> {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    const states = await electoralRepo.getStatesLive();
    const empty: OnboardingAnalyticsPayload = {
      totalUsers: 0,
      activeUsers: 0,
      signups24h: 0,
      signups7d: 0,
      signups30d: 0,
      verifiedEmails: 0,
      usersWithSavedPu: 0,
      savedPuCompletionPct: 0,
      byProvider: {},
      byRole: {},
      stateGaps: states.map((s) => ({
        stateId: s.id,
        stateName: s.name,
        geopoliticalZone: s.geopoliticalZone,
        officialPuCount: s.officialPuCount,
        onboardedUsers: 0,
        activeReviewers: 0,
        priorityTier: "CRITICAL_GAP",
      })),
    };
    if (!isSupabaseServiceRoleConfigured()) return empty;

    const admin = createSupabaseAdminClient();
    const [usersRes, savedPuRes] = await Promise.all([
      admin
        .from("users")
        .select("id, role, auth_provider, email_verified_at, is_active, created_at")
        .limit(10000),
      admin
        .from("user_saved_polling_units")
        .select("user_id, polling_units(state_id)")
        .eq("is_primary", true)
        .limit(10000),
    ]);

    const users = usersRes.data ?? [];
    const now = Date.now();
    const d24 = now - 24 * 60 * 60 * 1000;
    const d7 = now - 7 * 24 * 60 * 60 * 1000;
    const d30 = now - 30 * 24 * 60 * 60 * 1000;

    let activeUsers = 0;
    let signups24h = 0;
    let signups7d = 0;
    let signups30d = 0;
    let verifiedEmails = 0;
    const byProvider: Record<string, number> = {};
    const byRole: Record<string, number> = {};
    const reviewerIds = new Set<string>();

    for (const u of users) {
      if (u.is_active) activeUsers += 1;
      if (u.email_verified_at) verifiedEmails += 1;
      const t = new Date(String(u.created_at)).getTime();
      if (t >= d24) signups24h += 1;
      if (t >= d7) signups7d += 1;
      if (t >= d30) signups30d += 1;
      const prov = String(u.auth_provider ?? "EMAIL");
      byProvider[prov] = (byProvider[prov] ?? 0) + 1;
      const role = String(u.role ?? "CITIZEN");
      byRole[role] = (byRole[role] ?? 0) + 1;
      if (role === "INDEPENDENT_REVIEWER" && u.is_active) {
        reviewerIds.add(String(u.id));
      }
    }

    const stateUserCounts = new Map<number, number>();
    const stateReviewerCounts = new Map<number, number>();
    const usersWithPuSet = new Set<string>();

    for (const row of (savedPuRes.data ?? []) as Array<Record<string, unknown>>) {
      const uid = String(row.user_id);
      usersWithPuSet.add(uid);
      const pu = row.polling_units as Record<string, unknown> | null;
      const stateId = pu?.state_id ? Number(pu.state_id) : null;
      if (stateId) {
        stateUserCounts.set(stateId, (stateUserCounts.get(stateId) ?? 0) + 1);
        if (reviewerIds.has(uid)) {
          stateReviewerCounts.set(
            stateId,
            (stateReviewerCounts.get(stateId) ?? 0) + 1
          );
        }
      }
    }

    const stateGaps: OnboardingStateGapRow[] = states
      .map((s) => {
        const onboarded = stateUserCounts.get(s.id) ?? 0;
        const reviewers = stateReviewerCounts.get(s.id) ?? 0;
        const priorityTier: "CRITICAL_GAP" | "LOW_COVERAGE" | "ACTIVE" =
          onboarded === 0
            ? "CRITICAL_GAP"
            : onboarded < 10
            ? "LOW_COVERAGE"
            : "ACTIVE";
        return {
          stateId: s.id,
          stateName: s.name,
          geopoliticalZone: s.geopoliticalZone,
          officialPuCount: s.officialPuCount,
          onboardedUsers: onboarded,
          activeReviewers: reviewers,
          priorityTier,
        };
      })
      .sort((a, b) => a.onboardedUsers - b.onboardedUsers || b.officialPuCount - a.officialPuCount);

    const totalUsers = users.length;
    const usersWithSavedPu = usersWithPuSet.size;
    const savedPuCompletionPct =
      totalUsers > 0 ? Math.round((usersWithSavedPu / totalUsers) * 1000) / 10 : 0;

    return {
      totalUsers,
      activeUsers,
      signups24h,
      signups7d,
      signups30d,
      verifiedEmails,
      usersWithSavedPu,
      savedPuCompletionPct,
      byProvider,
      byRole,
      stateGaps,
    };
  },

  async listUsersDirectory(
    actorRole: string,
    search?: string,
    limit = 60
  ): Promise<AdminUserDirectoryRow[]> {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();

    let query = admin
      .from("users")
      .select("id, email, phone, auth_provider, email_verified_at, role, is_active, created_at")
      .order("created_at", { ascending: false })
      .limit(Math.max(1, Math.min(200, limit)));

    const cleanSearch = search?.trim();
    if (cleanSearch) {
      query = query.ilike("email", `%${cleanSearch}%`);
    }

    const { data: users, error } = await query;
    if (error || !users) return [];

    const ids = users.map((u) => String(u.id));
    const profileMap = new Map<string, { displayName: string; submissionCount: number }>();
    const puMap = new Map<string, string>();

    if (ids.length > 0) {
      const [pRes, puRes] = await Promise.all([
        admin
          .from("user_profiles")
          .select("user_id, display_name, submission_count")
          .in("user_id", ids),
        admin
          .from("user_saved_polling_units")
          .select("user_id, polling_units(pu_code)")
          .in("user_id", ids)
          .eq("is_primary", true),
      ]);
      for (const p of pRes.data ?? []) {
        profileMap.set(String(p.user_id), {
          displayName: String(p.display_name ?? "Citizen"),
          submissionCount: Number(p.submission_count ?? 0),
        });
      }
      for (const row of (puRes.data ?? []) as Array<Record<string, unknown>>) {
        const pu = row.polling_units as Record<string, unknown> | null;
        if (pu?.pu_code) puMap.set(String(row.user_id), String(pu.pu_code));
      }
    }

    return users.map((u) => {
      const prof = profileMap.get(String(u.id));
      return {
        id: String(u.id),
        email: u.email ? String(u.email) : null,
        phone: u.phone ? String(u.phone) : null,
        displayName: prof?.displayName ?? "Citizen",
        authProvider: String(u.auth_provider ?? "EMAIL"),
        role: u.role as UserRole,
        isActive: Boolean(u.is_active),
        emailVerifiedAt: u.email_verified_at ? String(u.email_verified_at) : null,
        submissionCount: prof?.submissionCount ?? 0,
        primaryPuCode: puMap.get(String(u.id)) ?? null,
        createdAt: String(u.created_at),
      };
    });
  },

  async updateUserAccount(params: {
    targetUserId: string;
    actorUserId: string;
    actorRole: string;
    newRole?: UserRole;
    isActive?: boolean;
    reason?: string | null;
    bypassDualControl?: boolean;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Live Supabase service role configuration required.");
    }
    const admin = createSupabaseAdminClient();

    const [{ data: target, error: tErr }, { count: activeAdminCount }] =
      await Promise.all([
        admin
          .from("users")
          .select("id, email, role, is_active")
          .eq("id", params.targetUserId)
          .single(),
        admin
          .from("users")
          .select("id", { count: "exact", head: true })
          .eq("role", "ADMIN")
          .eq("is_active", true),
      ]);

    if (tErr || !target) throw new Error("Target user not found.");

    const nextRole = params.newRole ?? (target.role as UserRole);
    const nextActive =
      typeof params.isActive === "boolean" ? params.isActive : Boolean(target.is_active);

    const guard = evaluateLastAdminGuard({
      targetCurrentRole: String(target.role),
      targetNextRole: nextRole,
      targetCurrentlyActive: Boolean(target.is_active),
      targetNextActive: nextActive,
      activeAdminCount: Number(activeAdminCount ?? 0),
    });
    if (!guard.allowed) {
      throw new Error(guard.reason ?? "Last-Admin lockout guard blocked this change.");
    }

    // Four-Eyes Dual-Admin approval hook when enabled and >= 2 active admins exist
    const settings = await this.getPlatformSettings();
    const isAdminElevationOrDemotion =
      nextRole !== target.role &&
      (nextRole === "ADMIN" || target.role === "ADMIN");

    if (
      !params.bypassDualControl &&
      settings.migration0010Ready &&
      settings.requireDualAdminApproval &&
      Number(activeAdminCount ?? 0) >= 2 &&
      isAdminElevationOrDemotion
    ) {
      const actionType: GovernanceApprovalAction =
        nextRole === "ADMIN" ? "PROMOTE_ADMIN" : "DEMOTE_ADMIN";
      const { data: approval, error: appErr } = await admin
        .from("governance_approvals")
        .insert({
          action_type: actionType,
          target_entity_table: "users",
          target_entity_id: params.targetUserId,
          payload: { newRole: nextRole, isActive: nextActive },
          reason: params.reason?.trim() || `Requested role change to ${nextRole}`,
          requested_by: params.actorUserId,
          status: "PENDING",
        })
        .select("id, action_type, status")
        .single();
      if (appErr) throw new Error(appErr.message);

      return {
        pendingSecondAdmin: true,
        approvalId: String(approval.id),
        message:
          "Four-Eyes Dual-Control active: queued for a second ADMIN to co-sign in Trust & Safety.",
      };
    }

    if (nextRole !== target.role) {
      await governanceRepo.syncUserRole({
        targetUserId: params.targetUserId,
        newRole: nextRole,
        actorUserId: params.actorUserId,
        actorRole: params.actorRole,
        action: "ADMIN_USER_ROLE_CHANGED",
        reason: params.reason ?? "Updated via Super-Admin User Directory",
      });
    }

    if (nextActive !== Boolean(target.is_active)) {
      const { error: upErr } = await admin
        .from("users")
        .update({ is_active: nextActive })
        .eq("id", params.targetUserId);
      if (upErr) throw new Error(upErr.message);

      await appendAudit({
        actorUserId: params.actorUserId,
        actorType: params.actorRole,
        entityTable: "users",
        entityId: params.targetUserId,
        action: nextActive ? "USER_REACTIVATED" : "USER_SUSPENDED",
        previousState: { isActive: target.is_active },
        newState: { isActive: nextActive, reason: params.reason ?? null },
      });
    }

    return {
      pendingSecondAdmin: false,
      userId: params.targetUserId,
      role: nextRole,
      isActive: nextActive,
    };
  },

  async anonymizeUserNdpa(params: {
    targetUserId: string;
    actorUserId: string;
    actorRole: string;
    reason?: string | null;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    const admin = createSupabaseAdminClient();
    const [{ data: target }, { count: activeAdminCount }] = await Promise.all([
      admin
        .from("users")
        .select("id, email, role, is_active")
        .eq("id", params.targetUserId)
        .single(),
      admin
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "ADMIN")
        .eq("is_active", true),
    ]);
    if (!target) throw new Error("User not found.");

    const guard = evaluateLastAdminGuard({
      targetCurrentRole: String(target.role),
      targetNextRole: "CITIZEN",
      targetCurrentlyActive: Boolean(target.is_active),
      targetNextActive: false,
      activeAdminCount: Number(activeAdminCount ?? 0),
    });
    if (!guard.allowed) throw new Error(guard.reason ?? "Cannot anonymize last active ADMIN.");

    const originalEmail = target.email ? String(target.email) : null;
    const anonSlug = `erased-${params.targetUserId.slice(0, 8)}@anonymized.votetrace.ng`;

    await Promise.all([
      admin
        .from("users")
        .update({
          email: anonSlug,
          phone: null,
          role: "CITIZEN",
          is_active: false,
        })
        .eq("id", params.targetUserId),
      admin
        .from("user_profiles")
        .update({ display_name: "Anonymized Citizen (NDPA 2023)" })
        .eq("user_id", params.targetUserId),
      admin
        .from("user_saved_polling_units")
        .delete()
        .eq("user_id", params.targetUserId),
      admin
        .from("partner_memberships")
        .update({ status: "REVOKED", revoked_at: new Date().toISOString() })
        .eq("user_id", params.targetUserId),
      admin.auth.admin.updateUserById(params.targetUserId, {
        email: anonSlug,
        ban_duration: "876000h",
        app_metadata: { role: "CITIZEN", ndpa_erased: true },
      }),
    ]);

    await appendAudit({
      actorUserId: params.actorUserId,
      actorType: params.actorRole,
      entityTable: "users",
      entityId: params.targetUserId,
      action: "NDPA_ACCOUNT_ANONYMIZED",
      newState: {
        reason: params.reason?.trim() || "NDPA 2023 data-subject erasure request",
        anonymizedEmail: anonSlug,
      },
    });

    if (originalEmail && !originalEmail.endsWith("@anonymized.votetrace.ng")) {
      await sendTransactionalEmail({
        toEmail: originalEmail,
        fromEmail: "no-reply@votetrace.ng",
        replyToEmail: "admin@votetrace.ng",
        subject: "VoteTrace Nigeria | NDPA 2023 Account Erasure Confirmed",
        textContent:
          "Your personal profile, email address, phone number, and saved polling-unit preferences have been erased from VoteTrace Nigeria in accordance with the Nigeria Data Protection Act (NDPA 2023). Any previously confirmed Form EC8A polling-unit records remain preserved in anonymized form without personal attribution.",
        templateCategory: "NDPA_ERASURE_CONFIRMATION",
        relatedEntityId: params.targetUserId,
        actorUserId: params.actorUserId,
      });
    }

    return { anonymized: true, userId: params.targetUserId };
  },

  async createStaffInvitation(params: {
    invitedEmail: string;
    targetRole: "ADMIN" | "AUDITOR";
    note?: string | null;
    actorUserId: string;
    actorRole: string;
    originUrl?: string;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    const email = params.invitedEmail.trim().toLowerCase();
    if (!email.includes("@")) throw new Error("Valid staff email is required.");
    if (!["ADMIN", "AUDITOR"].includes(params.targetRole)) {
      throw new Error("Staff invitations support ADMIN or AUDITOR roles only.");
    }

    const admin = createSupabaseAdminClient();
    const rawToken = crypto.randomBytes(32).toString("base64url");
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

    const { data, error } = await admin
      .from("staff_invitations")
      .insert({
        invited_email: email,
        target_role: params.targetRole,
        token_hash: tokenHash,
        invited_by: params.actorUserId,
        note: params.note?.trim() || null,
        expires_at: expiresAt,
      })
      .select("id, invited_email, target_role, expires_at")
      .single();

    if (error) {
      if (isMissingRelation(error)) {
        throw new Error("Migration 0010 has not been applied yet. Run pnpm db:migrate first.");
      }
      throw new Error(error.message);
    }

    const invitePath = `/admin/invite/${rawToken}`;
    const inviteUrl = params.originUrl ? `${params.originUrl}${invitePath}` : invitePath;

    await appendAudit({
      actorUserId: params.actorUserId,
      actorType: params.actorRole,
      entityTable: "staff_invitations",
      entityId: String(data.id),
      action: "STAFF_INVITATION_CREATED",
      newState: { targetRole: params.targetRole, expiresAt },
    });

    const emailRes = await sendTransactionalEmail({
      toEmail: email,
      fromEmail: "no-reply@votetrace.ng",
      replyToEmail: "admin@votetrace.ng",
      subject: `VoteTrace Nigeria | Invitation to Join as ${params.targetRole}`,
      textContent: `You have been invited to join the VoteTrace Nigeria Governance Team with the ${params.targetRole} role.\n\nAccept your single-use invitation (expires in 48 hours):\n${inviteUrl}\n\nIf you did not expect this invitation, please ignore this email.`,
      templateCategory: "STAFF_INVITATION",
      relatedEntityId: String(data.id),
      actorUserId: params.actorUserId,
    });

    return {
      invitationId: String(data.id),
      invitedEmail: email,
      targetRole: params.targetRole,
      expiresAt,
      invitePath,
      emailStatus: emailRes.status,
    };
  },

  async previewStaffInvitation(rawToken: string) {
    if (!isSupabaseServiceRoleConfigured()) return null;
    const admin = createSupabaseAdminClient();
    const tokenHash = sha256Hex(rawToken.trim());
    const { data, error } = await admin
      .from("staff_invitations")
      .select("id, invited_email, target_role, note, expires_at, accepted_at, revoked_at")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (error || !data) return null;
    return {
      invitationId: String(data.id),
      invitedEmail: String(data.invited_email),
      targetRole: data.target_role as "ADMIN" | "AUDITOR",
      note: data.note ? String(data.note) : null,
      expiresAt: String(data.expires_at),
      isExpired: new Date(String(data.expires_at)).getTime() < Date.now(),
      isAccepted: Boolean(data.accepted_at),
      isRevoked: Boolean(data.revoked_at),
    };
  },

  async acceptStaffInvitation(params: {
    rawToken: string;
    userId: string;
    userEmail: string | null;
  }) {
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Live Supabase service role configuration required.");
    }
    const admin = createSupabaseAdminClient();
    const tokenHash = sha256Hex(params.rawToken.trim());

    const { data: inv, error } = await admin
      .from("staff_invitations")
      .select("*")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (error || !inv) throw new Error("Staff invitation link is invalid.");
    if (inv.revoked_at) throw new Error("This staff invitation was revoked.");
    if (inv.accepted_at) throw new Error("This staff invitation was already used.");
    if (new Date(String(inv.expires_at)).getTime() < Date.now()) {
      throw new Error("This 48-hour staff invitation link has expired.");
    }
    if (
      !params.userEmail ||
      params.userEmail.trim().toLowerCase() !== String(inv.invited_email).toLowerCase()
    ) {
      throw new Error(
        `This invitation is bound to ${inv.invited_email}. Sign in with that email address to accept.`
      );
    }

    await governanceRepo.syncUserRole({
      targetUserId: params.userId,
      newRole: inv.target_role as UserRole,
      actorUserId: String(inv.invited_by),
      actorRole: "ADMIN",
      action: "STAFF_INVITATION_ACCEPTED",
      reason: `Accepted single-use staff invite ${inv.id}`,
    });

    await admin
      .from("staff_invitations")
      .update({
        accepted_by: params.userId,
        accepted_at: new Date().toISOString(),
      })
      .eq("id", inv.id);

    return { role: inv.target_role as "ADMIN" | "AUDITOR" };
  },

  async listGovernanceApprovals(actorRole: string): Promise<GovernanceApprovalRecord[]> {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("governance_approvals")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      if (isMissingRelation(error)) return [];
      throw new Error(error.message);
    }
    return (data ?? []).map((r) => ({
      id: String(r.id),
      actionType: r.action_type as GovernanceApprovalAction,
      targetEntityTable: String(r.target_entity_table),
      targetEntityId: String(r.target_entity_id),
      payload: (r.payload ?? {}) as Record<string, unknown>,
      reason: String(r.reason),
      requestedBy: String(r.requested_by),
      approvedBy: r.approved_by ? String(r.approved_by) : null,
      status: String(r.status),
      decisionNotes: r.decision_notes ? String(r.decision_notes) : null,
      createdAt: String(r.created_at),
      expiresAt: String(r.expires_at),
    }));
  },

  async decideGovernanceApproval(params: {
    approvalId: string;
    decision: "APPROVED" | "REJECTED";
    decisionNotes?: string | null;
    actorUserId: string;
    actorRole: string;
  }) {
    const admin = createSupabaseAdminClient();
    const { data: reqRow, error } = await admin
      .from("governance_approvals")
      .select("*")
      .eq("id", params.approvalId)
      .single();
    if (error || !reqRow) throw new Error("Approval request not found.");
    if (reqRow.status !== "PENDING") {
      throw new Error(`Approval request is already ${reqRow.status}.`);
    }

    const check = evaluateDualAdminCosign(
      String(reqRow.requested_by),
      params.actorUserId,
      params.actorRole
    );
    if (!check.allowed) throw new Error(check.reason ?? "Dual-admin co-sign rejected.");

    if (params.decision === "APPROVED") {
      const payload = (reqRow.payload ?? {}) as Record<string, unknown>;
      if (
        reqRow.action_type === "PROMOTE_ADMIN" ||
        reqRow.action_type === "DEMOTE_ADMIN"
      ) {
        await this.updateUserAccount({
          targetUserId: String(reqRow.target_entity_id),
          actorUserId: params.actorUserId,
          actorRole: params.actorRole,
          newRole: String(payload.newRole) as UserRole,
          isActive:
            typeof payload.isActive === "boolean" ? payload.isActive : undefined,
          reason: `Four-Eyes co-signed approval ${reqRow.id}: ${reqRow.reason}`,
          bypassDualControl: true,
        });
      }
    }

    await admin
      .from("governance_approvals")
      .update({
        status: params.decision,
        approved_by: params.actorUserId,
        decision_notes: params.decisionNotes?.trim() || null,
        decided_at: new Date().toISOString(),
      })
      .eq("id", params.approvalId);

    await appendAudit({
      actorUserId: params.actorUserId,
      actorType: params.actorRole,
      entityTable: "governance_approvals",
      entityId: params.approvalId,
      action: `GOVERNANCE_APPROVAL_${params.decision}`,
      newState: {
        actionType: reqRow.action_type,
        requestedBy: reqRow.requested_by,
      },
    });

    return { id: params.approvalId, status: params.decision };
  },

  async createSupportTicket(params: {
    category: SupportTicketCategory;
    senderName: string;
    senderEmail: string;
    organizationName?: string | null;
    subject: string;
    messageBody: string;
    userId?: string | null;
  }) {
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Live database unavailable for ticket intake.");
    }
    if (!SUPPORT_TICKET_CATEGORIES.includes(params.category)) {
      throw new Error("Invalid inquiry category.");
    }
    const email = params.senderEmail.trim().toLowerCase();
    if (!email.includes("@")) throw new Error("Valid email address is required.");
    if (params.subject.trim().length < 4) {
      throw new Error("Subject must be at least 4 characters.");
    }
    if (params.messageBody.trim().length < 15) {
      throw new Error("Please include at least 15 characters in your message.");
    }

    const admin = createSupabaseAdminClient();
    const ticketCode = generateTicketCode();
    const priority = deriveDefaultTicketPriority(params.category);

    const { data, error } = await admin
      .from("support_tickets")
      .insert({
        ticket_code: ticketCode,
        category: params.category,
        sender_name: params.senderName.trim().slice(0, 140),
        sender_email: email,
        organization_name: params.organizationName?.trim().slice(0, 160) || null,
        subject: params.subject.trim().slice(0, 200),
        message_body: params.messageBody.trim().slice(0, 5000),
        status: "OPEN",
        priority,
        user_id: params.userId ?? null,
      })
      .select("id, ticket_code, status, priority, created_at")
      .single();

    if (error) {
      if (isMissingRelation(error)) {
        throw new Error(
          "Support inbox table is pending Migration 0010. Please email admin@votetrace.ng directly."
        );
      }
      throw new Error(error.message);
    }

    return {
      id: String(data.id),
      ticketCode: String(data.ticket_code),
      status: data.status as SupportTicketStatus,
      priority: data.priority as SupportTicketPriority,
      createdAt: String(data.created_at),
    };
  },

  async listSupportTickets(
    actorRole: string,
    statusFilter?: string
  ): Promise<SupportTicketRecord[]> {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    let query = admin
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (
      statusFilter &&
      SUPPORT_TICKET_STATUSES.includes(statusFilter as SupportTicketStatus)
    ) {
      query = query.eq("status", statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      if (isMissingRelation(error)) return [];
      throw new Error(error.message);
    }

    return (data ?? []).map((r) => ({
      id: String(r.id),
      ticketCode: String(r.ticket_code),
      category: r.category as SupportTicketCategory,
      senderName: String(r.sender_name),
      senderEmail: String(r.sender_email),
      organizationName: r.organization_name ? String(r.organization_name) : null,
      subject: String(r.subject),
      messageBody: String(r.message_body),
      status: r.status as SupportTicketStatus,
      priority: r.priority as SupportTicketPriority,
      assignedAdminId: r.assigned_admin_id ? String(r.assigned_admin_id) : null,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
      resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
    }));
  },

  async getTicketReplies(
    actorRole: string,
    ticketId: string
  ): Promise<SupportReplyRecord[]> {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("support_replies")
      .select("*")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    const authorIds = Array.from(new Set(data.map((r) => String(r.author_user_id))));
    const nameMap = new Map<string, string>();
    if (authorIds.length > 0) {
      const { data: profiles } = await admin
        .from("user_profiles")
        .select("user_id, display_name")
        .in("user_id", authorIds);
      for (const p of profiles ?? []) {
        nameMap.set(String(p.user_id), String(p.display_name));
      }
    }

    return data.map((r) => ({
      id: String(r.id),
      ticketId: String(r.ticket_id),
      authorUserId: String(r.author_user_id),
      authorName: nameMap.get(String(r.author_user_id)) ?? "VoteTrace Admin",
      isInternalNote: Boolean(r.is_internal_note),
      body: String(r.body),
      deliveryStatus: String(r.delivery_status),
      brevoMessageId: r.brevo_message_id ? String(r.brevo_message_id) : null,
      createdAt: String(r.created_at),
    }));
  },

  async updateSupportTicket(params: {
    ticketId: string;
    actorUserId: string;
    actorRole: string;
    status?: SupportTicketStatus;
    priority?: SupportTicketPriority;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    const admin = createSupabaseAdminClient();
    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (params.status) {
      patch.status = params.status;
      patch.resolved_at =
        params.status === "RESOLVED" ? new Date().toISOString() : null;
    }
    if (params.priority) patch.priority = params.priority;

    const { error } = await admin
      .from("support_tickets")
      .update(patch)
      .eq("id", params.ticketId);
    if (error) throw new Error(error.message);
    return { updated: true };
  },

  async replyToSupportTicket(params: {
    ticketId: string;
    actorUserId: string;
    actorRole: string;
    body: string;
    isInternalNote: boolean;
    fromEmail?: string | null;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    const cleanBody = params.body.trim();
    if (cleanBody.length < 2) throw new Error("Reply body cannot be empty.");

    const admin = createSupabaseAdminClient();
    const { data: ticket, error: tErr } = await admin
      .from("support_tickets")
      .select("id, ticket_code, sender_name, sender_email, subject")
      .eq("id", params.ticketId)
      .single();
    if (tErr || !ticket) throw new Error("Ticket not found.");

    let deliveryStatus: "INTERNAL" | "SENT" | "FAILED" | "LOGGED_ONLY" = "INTERNAL";
    let brevoMessageId: string | null = null;

    if (!params.isInternalNote) {
      const emailRes = await sendTransactionalEmail({
        toEmail: String(ticket.sender_email),
        toName: String(ticket.sender_name),
        fromEmail: params.fromEmail ?? null,
        replyToEmail:
          params.fromEmail === "no-reply@votetrace.ng"
            ? "admin@votetrace.ng"
            : params.fromEmail ?? null,
        subject: `Re: [${ticket.ticket_code}] ${ticket.subject}`,
        textContent: `${cleanBody}\n\n---\nVoteTrace Nigeria Support (${ticket.ticket_code})\nhttps://votetrace.ng`,
        templateCategory: "SUPPORT_TICKET_REPLY",
        relatedEntityId: String(ticket.id),
        actorUserId: params.actorUserId,
      });
      deliveryStatus = emailRes.status;
      brevoMessageId = emailRes.providerMessageId;
    }

    const { data: reply, error: rErr } = await admin
      .from("support_replies")
      .insert({
        ticket_id: params.ticketId,
        author_user_id: params.actorUserId,
        is_internal_note: params.isInternalNote,
        body: cleanBody,
        delivery_status: deliveryStatus,
        brevo_message_id: brevoMessageId,
      })
      .select("id, delivery_status, created_at")
      .single();
    if (rErr) throw new Error(rErr.message);

    if (!params.isInternalNote) {
      await admin
        .from("support_tickets")
        .update({
          status: "WAITING_ON_SENDER",
          assigned_admin_id: params.actorUserId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", params.ticketId);
    }

    return {
      id: String(reply.id),
      deliveryStatus,
      createdAt: String(reply.created_at),
    };
  },

  async listEmailDeliveryLogs(actorRole: string): Promise<EmailDeliveryLogRecord[]> {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("email_delivery_logs")
      .select("id, recipient_email, subject, template_category, status, provider_message_id, error_message, attempt_count, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      if (isMissingRelation(error)) return [];
      throw new Error(error.message);
    }

    return (data ?? []).map((r) => ({
      id: String(r.id),
      recipientEmail: String(r.recipient_email),
      subject: String(r.subject),
      templateCategory: String(r.template_category),
      status: String(r.status),
      providerMessageId: r.provider_message_id ? String(r.provider_message_id) : null,
      errorMessage: r.error_message ? String(r.error_message) : null,
      attemptCount: Number(r.attempt_count ?? 1),
      createdAt: String(r.created_at),
    }));
  },

  async retryEmailDelivery(logId: string, actorUserId: string, actorRole: string) {
    if (!canMutateGovernance(actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    const admin = createSupabaseAdminClient();
    const { data: row, error } = await admin
      .from("email_delivery_logs")
      .select("*")
      .eq("id", logId)
      .single();
    if (error || !row) throw new Error("Email log entry not found.");

    const res = await sendTransactionalEmail({
      toEmail: String(row.recipient_email),
      subject: String(row.subject),
      textContent: String(row.body_text),
      templateCategory: String(row.template_category),
      relatedEntityId: row.related_entity_id ? String(row.related_entity_id) : null,
      actorUserId,
    });

    await admin
      .from("email_delivery_logs")
      .update({
        status: res.status,
        provider_message_id: res.providerMessageId,
        error_message: res.errorMessage,
        attempt_count: Number(row.attempt_count ?? 1) + 1,
        last_attempt_at: new Date().toISOString(),
      })
      .eq("id", logId);

    return res;
  },

  async composeAndSendAdminEmail(params: {
    actorUserId: string;
    actorRole: string;
    toEmail: string;
    toName?: string | null;
    fromEmail?: string | null;
    subject: string;
    body: string;
    trackAsThread?: boolean;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    const cleanTo = params.toEmail.trim().toLowerCase();
    if (!cleanTo.includes("@") || cleanTo.length > 254) {
      throw new Error("Valid recipient email address is required.");
    }
    const cleanSubject = params.subject.trim().slice(0, 200);
    if (cleanSubject.length < 2) {
      throw new Error("Email subject must be at least 2 characters.");
    }
    const cleanBody = params.body.trim().slice(0, 5000);
    if (cleanBody.length < 2) {
      throw new Error("Email message body cannot be empty.");
    }

    const allowedSenders = getAllowedBrevoSenders();
    const requestedFrom = params.fromEmail?.trim().toLowerCase();
    const resolvedFrom =
      requestedFrom && allowedSenders.includes(requestedFrom)
        ? requestedFrom
        : allowedSenders[0] || "admin@votetrace.ng";

    const cleanToName = params.toName?.trim().slice(0, 140) || cleanTo;
    const shouldTrack = params.trackAsThread !== false;
    let ticketId: string | null = null;
    let ticketCode: string | null = null;

    if (shouldTrack && isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      const candidateCode = generateTicketCode();
      const { data: ticketRow, error: tErr } = await admin
        .from("support_tickets")
        .insert({
          ticket_code: candidateCode,
          category: "GENERAL_SUPPORT",
          sender_name: cleanToName,
          sender_email: cleanTo,
          organization_name: `Outbound via ${resolvedFrom}`,
          subject: cleanSubject,
          message_body: `[OUTBOUND EMAIL | From: ${resolvedFrom} -> To: ${cleanTo}]\n\n${cleanBody}`.slice(
            0,
            5000
          ),
          status: "WAITING_ON_SENDER",
          priority: "NORMAL",
          assigned_admin_id: params.actorUserId,
        })
        .select("id, ticket_code")
        .single();

      if (!tErr && ticketRow) {
        ticketId = String(ticketRow.id);
        ticketCode = String(ticketRow.ticket_code);
      }
    }

    const subjectWithRef = ticketCode
      ? `[${ticketCode}] ${cleanSubject}`.slice(0, 240)
      : cleanSubject;

    const emailResult = await sendTransactionalEmail({
      toEmail: cleanTo,
      toName: cleanToName,
      fromEmail: resolvedFrom,
      replyToEmail:
        resolvedFrom === "no-reply@votetrace.ng"
          ? "admin@votetrace.ng"
          : resolvedFrom,
      subject: subjectWithRef,
      textContent: cleanBody,
      templateCategory: "ADMIN_OUTBOUND_COMPOSE",
      relatedEntityId: ticketId,
      actorUserId: params.actorUserId,
    });

    if (ticketId && isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      await admin.from("support_replies").insert({
        ticket_id: ticketId,
        author_user_id: params.actorUserId,
        is_internal_note: false,
        body: `[Sent from ${resolvedFrom} to ${cleanTo}]\n\n${cleanBody}`,
        delivery_status: emailResult.status,
        brevo_message_id: emailResult.providerMessageId,
      });
    }

    await appendAudit({
      actorUserId: params.actorUserId,
      actorType: params.actorRole,
      entityTable: "email_delivery_logs",
      entityId: emailResult.logId ?? ticketId ?? cleanTo,
      action: "ADMIN_EMAIL_COMPOSED",
      newState: {
        fromEmail: resolvedFrom,
        recipientDomain: cleanTo.split("@")[1] ?? "unknown",
        deliveryStatus: emailResult.status,
        ticketCode,
      },
    });

    return {
      ticketId,
      ticketCode,
      fromEmail: resolvedFrom,
      emailResult,
    };
  },

  async ingestInboundEmail(params: {
    fromEmail: string;
    fromName?: string | null;
    toEmail: string;
    subject: string;
    textBody: string;
  }): Promise<{
    action: "CREATED" | "APPENDED";
    ticketId: string;
    ticketCode: string;
  }> {
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Live database unavailable for inbound email ingestion.");
    }
    const cleanFrom = params.fromEmail.trim().toLowerCase().slice(0, 254);
    const cleanTo = params.toEmail.trim().toLowerCase().slice(0, 254);
    if (!cleanFrom.includes("@") || !cleanTo.includes("@")) {
      throw new Error("Valid fromEmail and toEmail are required.");
    }

    const cleanFromName =
      params.fromName?.trim().slice(0, 140) || cleanFrom.split("@")[0] || cleanFrom;
    const cleanSubject = (params.subject.trim() || "(No subject)").slice(0, 200);
    const cleanBody = (params.textBody.trim() || "(Empty email body)").slice(0, 5000);

    const lowerSubj = cleanSubject.toLowerCase();
    let category: SupportTicketCategory = "GENERAL_SUPPORT";
    if (lowerSubj.includes("[security]") || lowerSubj.includes("vulnerability")) {
      category = "SECURITY_DISCLOSURE";
    } else if (
      lowerSubj.includes("legal hold") ||
      lowerSubj.includes("subpoena") ||
      lowerSubj.includes("tribunal")
    ) {
      category = "LEGAL_HOLD_NOTICE";
    } else if (
      lowerSubj.includes("privacy") ||
      lowerSubj.includes("ndpa") ||
      lowerSubj.includes("delete my")
    ) {
      category = "NDPA_PRIVACY_DELETION";
    } else if (
      lowerSubj.includes("press") ||
      lowerSubj.includes("media") ||
      lowerSubj.includes("journalist")
    ) {
      category = "MEDIA_PRESS";
    } else if (
      lowerSubj.includes("partner") ||
      lowerSubj.includes("observer") ||
      lowerSubj.includes("grant") ||
      lowerSubj.includes("fellowship") ||
      lowerSubj.includes("cso")
    ) {
      category = "OBSERVER_PARTNER_INQUIRY";
    }

    const admin = createSupabaseAdminClient();
    const codeMatch = cleanSubject.match(/\b(TKT-2027-[A-Z0-9]+|VTR-SUP-[A-Z0-9-]+)\b/i);
    let existingTicket: { id: string; ticket_code: string; message_body: string } | null = null;

    if (codeMatch?.[1]) {
      const { data } = await admin
        .from("support_tickets")
        .select("id, ticket_code, message_body")
        .eq("ticket_code", codeMatch[1].toUpperCase())
        .maybeSingle();
      if (data) {
        existingTicket = {
          id: String(data.id),
          ticket_code: String(data.ticket_code),
          message_body: String(data.message_body ?? ""),
        };
      }
    }

    if (!existingTicket) {
      const baseSubject = cleanSubject.replace(/^(re|fwd|fw):\s*/gi, "").trim();
      if (baseSubject.length >= 3) {
        const { data } = await admin
          .from("support_tickets")
          .select("id, ticket_code, message_body")
          .eq("sender_email", cleanFrom)
          .neq("status", "SPAM")
          .ilike("subject", `%${baseSubject}%`)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (data) {
          existingTicket = {
            id: String(data.id),
            ticket_code: String(data.ticket_code),
            message_body: String(data.message_body ?? ""),
          };
        }
      }
    }

    if (existingTicket) {
      const stamp = new Date().toISOString();
      const updatedBody = `${existingTicket.message_body}\n\n--- INBOUND EMAIL (${stamp} | From: ${cleanFrom} -> To: ${cleanTo}) ---\n${cleanBody}`.slice(
        0,
        12000
      );
      const { error: updErr } = await admin
        .from("support_tickets")
        .update({
          message_body: updatedBody,
          status: "OPEN",
          updated_at: stamp,
        })
        .eq("id", existingTicket.id);
      if (updErr) throw new Error(updErr.message);

      return {
        action: "APPENDED",
        ticketId: existingTicket.id,
        ticketCode: existingTicket.ticket_code,
      };
    }

    const ticketCode = generateTicketCode();
    const { data: created, error: insErr } = await admin
      .from("support_tickets")
      .insert({
        ticket_code: ticketCode,
        category,
        sender_name: cleanFromName,
        sender_email: cleanFrom,
        organization_name: `Inbound -> ${cleanTo}`,
        subject: cleanSubject,
        message_body: cleanBody,
        status: "OPEN",
        priority: deriveDefaultTicketPriority(category),
      })
      .select("id, ticket_code")
      .single();

    if (insErr || !created) {
      throw new Error(insErr?.message ?? "Failed storing inbound email.");
    }

    return {
      action: "CREATED",
      ticketId: String(created.id),
      ticketCode: String(created.ticket_code),
    };
  },

  async listActiveAnnouncements(): Promise<SiteAnnouncementRecord[]> {
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    const nowIso = new Date().toISOString();
    const { data, error } = await admin
      .from("site_announcements")
      .select("*")
      .eq("is_active", true)
      .lte("starts_at", nowIso)
      .order("created_at", { ascending: false })
      .limit(3);

    if (error || !data) return [];
    return data
      .filter((r) => !r.ends_at || new Date(String(r.ends_at)).getTime() > Date.now())
      .map((r) => ({
        id: String(r.id),
        title: String(r.title),
        message: String(r.message),
        severity: r.severity as AnnouncementSeverity,
        ctaLabel: r.cta_label ? String(r.cta_label) : null,
        ctaHref: r.cta_href ? String(r.cta_href) : null,
        isActive: Boolean(r.is_active),
        startsAt: String(r.starts_at),
        endsAt: r.ends_at ? String(r.ends_at) : null,
        createdAt: String(r.created_at),
      }));
  },

  async adminListAnnouncements(actorRole: string): Promise<SiteAnnouncementRecord[]> {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("site_announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      if (isMissingRelation(error)) return [];
      throw new Error(error.message);
    }

    return (data ?? []).map((r) => ({
      id: String(r.id),
      title: String(r.title),
      message: String(r.message),
      severity: r.severity as AnnouncementSeverity,
      ctaLabel: r.cta_label ? String(r.cta_label) : null,
      ctaHref: r.cta_href ? String(r.cta_href) : null,
      isActive: Boolean(r.is_active),
      startsAt: String(r.starts_at),
      endsAt: r.ends_at ? String(r.ends_at) : null,
      createdAt: String(r.created_at),
    }));
  },

  async createAnnouncement(params: {
    actorUserId: string;
    actorRole: string;
    title: string;
    message: string;
    severity: AnnouncementSeverity;
    ctaLabel?: string | null;
    ctaHref?: string | null;
    endsAt?: string | null;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    if (!ANNOUNCEMENT_SEVERITIES.includes(params.severity)) {
      throw new Error("Invalid severity.");
    }
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("site_announcements")
      .insert({
        title: params.title.trim().slice(0, 160),
        message: params.message.trim().slice(0, 600),
        severity: params.severity,
        cta_label: params.ctaLabel?.trim().slice(0, 64) || null,
        cta_href: params.ctaHref?.trim() || null,
        is_active: true,
        ends_at: params.endsAt || null,
        created_by: params.actorUserId,
      })
      .select("id")
      .single();

    if (error) throw new Error(error.message);

    await appendAudit({
      actorUserId: params.actorUserId,
      actorType: params.actorRole,
      entityTable: "site_announcements",
      entityId: String(data.id),
      action: "SITE_ANNOUNCEMENT_PUBLISHED",
      newState: { title: params.title.trim(), severity: params.severity },
    });

    return { id: String(data.id) };
  },

  async toggleAnnouncement(params: {
    id: string;
    isActive: boolean;
    actorUserId: string;
    actorRole: string;
  }) {
    if (!canMutateGovernance(params.actorRole)) {
      throw new Error("Forbidden: ADMIN role required.");
    }
    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("site_announcements")
      .update({ is_active: params.isActive, updated_at: new Date().toISOString() })
      .eq("id", params.id);
    if (error) throw new Error(error.message);
    return { id: params.id, isActive: params.isActive };
  },

  async detectSubmissionAnomalies(actorRole: string) {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) return { bursts: [] };
    const admin = createSupabaseAdminClient();
    const minus15m = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { data } = await admin
      .from("result_submissions")
      .select("polling_unit_id, user_id, server_received_at")
      .neq("status", "DRAFT")
      .gte("server_received_at", minus15m)
      .limit(500);

    const byPu = new Map<string, number>();
    const byUser = new Map<string, number>();
    for (const row of data ?? []) {
      const pu = String(row.polling_unit_id);
      const u = String(row.user_id);
      byPu.set(pu, (byPu.get(pu) ?? 0) + 1);
      byUser.set(u, (byUser.get(u) ?? 0) + 1);
    }

    const bursts: Array<{
      kind: "POLLING_UNIT_BURST" | "ACCOUNT_BURST";
      entityId: string;
      countLast15m: number;
    }> = [];
    for (const [pu, count] of byPu.entries()) {
      if (count >= 5) bursts.push({ kind: "POLLING_UNIT_BURST", entityId: pu, countLast15m: count });
    }
    for (const [u, count] of byUser.entries()) {
      if (count >= 5) bursts.push({ kind: "ACCOUNT_BURST", entityId: u, countLast15m: count });
    }
    return { bursts };
  },

  async globalAdminSearch(actorRole: string, rawQuery: string) {
    if (!canAccessAdminControlRoom(actorRole)) {
      throw new Error("Forbidden: ADMIN or AUDITOR role required.");
    }
    const q = rawQuery.trim();
    if (q.length < 2 || !isSupabaseServiceRoleConfigured()) {
      return { users: [], submissions: [], discrepancies: [], partners: [], tickets: [], reports: [] };
    }
    const admin = createSupabaseAdminClient();
    const pattern = `%${q}%`;

    const [usersRes, subsRes, discRes, orgRes, tktRes, rptRes] = await Promise.all([
      admin.from("users").select("id, email, role").ilike("email", pattern).limit(5),
      admin
        .from("result_submissions")
        .select("id, evidence_reference_no, public_share_slug, status")
        .ilike("evidence_reference_no", pattern)
        .limit(5),
      admin
        .from("discrepancy_reports")
        .select("id, discrepancy_code, human_review_status")
        .ilike("discrepancy_code", pattern)
        .limit(5),
      admin
        .from("partner_organizations")
        .select("id, org_code, name, status")
        .or(`name.ilike.${pattern},org_code.ilike.${pattern}`)
        .limit(5),
      admin
        .from("support_tickets")
        .select("id, ticket_code, subject, status")
        .or(`ticket_code.ilike.${pattern},subject.ilike.${pattern},sender_email.ilike.${pattern}`)
        .limit(5),
      admin
        .from("partner_shared_reports")
        .select("id, report_code, title, visibility")
        .or(`report_code.ilike.${pattern},title.ilike.${pattern}`)
        .limit(5),
    ]);

    return {
      users: usersRes.data ?? [],
      submissions: subsRes.data ?? [],
      discrepancies: discRes.data ?? [],
      partners: orgRes.data ?? [],
      tickets: tktRes.error ? [] : (tktRes.data ?? []),
      reports: rptRes.error ? [] : (rptRes.data ?? []),
    };
  },
};
