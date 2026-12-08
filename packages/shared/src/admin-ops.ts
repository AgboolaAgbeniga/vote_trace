export const SUPPORT_TICKET_CATEGORIES = [
  "GENERAL_SUPPORT",
  "OBSERVER_PARTNER_INQUIRY",
  "NDPA_PRIVACY_DELETION",
  "MEDIA_PRESS",
  "LEGAL_HOLD_NOTICE",
  "SECURITY_DISCLOSURE",
] as const;
export type SupportTicketCategory = (typeof SUPPORT_TICKET_CATEGORIES)[number];

export const SUPPORT_CATEGORY_LABELS: Record<SupportTicketCategory, string> = {
  GENERAL_SUPPORT: "Citizen & General Support",
  OBSERVER_PARTNER_INQUIRY: "International Observer / CSO / Party Inquiry",
  NDPA_PRIVACY_DELETION: "NDPA 2023 Privacy & Data Deletion Request",
  MEDIA_PRESS: "Media & Press Inquiry",
  LEGAL_HOLD_NOTICE: "Legal Hold / Court Order Notice",
  SECURITY_DISCLOSURE: "Security Vulnerability Disclosure",
};

export const SUPPORT_TICKET_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_ON_SENDER",
  "RESOLVED",
  "SPAM",
] as const;
export type SupportTicketStatus = (typeof SUPPORT_TICKET_STATUSES)[number];

export const SUPPORT_TICKET_PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
] as const;
export type SupportTicketPriority = (typeof SUPPORT_TICKET_PRIORITIES)[number];

export const ANNOUNCEMENT_SEVERITIES = ["INFO", "SUCCESS", "WARNING"] as const;
export type AnnouncementSeverity = (typeof ANNOUNCEMENT_SEVERITIES)[number];

export const GOVERNANCE_APPROVAL_ACTIONS = [
  "PROMOTE_ADMIN",
  "DEMOTE_ADMIN",
  "RELEASE_LEGAL_HOLD",
  "TOGGLE_EMERGENCY_READ_ONLY",
  "ANONYMIZE_USER_NDPA",
] as const;
export type GovernanceApprovalAction =
  (typeof GOVERNANCE_APPROVAL_ACTIONS)[number];

export interface LastAdminGuardInput {
  targetCurrentRole: string;
  targetNextRole: string;
  targetCurrentlyActive: boolean;
  targetNextActive: boolean;
  activeAdminCount: number;
}

/**
 * Prevents the final active platform ADMIN from being demoted or deactivated,
 * guaranteeing that the organization can never lock itself out of /admin.
 */
export function evaluateLastAdminGuard(input: LastAdminGuardInput): {
  allowed: boolean;
  reason: string | null;
} {
  const wasActiveAdmin =
    input.targetCurrentRole === "ADMIN" && input.targetCurrentlyActive;
  const staysActiveAdmin =
    input.targetNextRole === "ADMIN" && input.targetNextActive;

  if (wasActiveAdmin && !staysActiveAdmin && input.activeAdminCount <= 1) {
    return {
      allowed: false,
      reason:
        "Last-Admin Lockout Protection: promote another active ADMIN before demoting or deactivating the final platform administrator.",
    };
  }
  return { allowed: true, reason: null };
}

/**
 * Enforces Four-Eyes ("2-Admin") co-sign separation: the second approver must
 * be a different ADMIN account from the requester.
 */
export function evaluateDualAdminCosign(
  requestedByUserId: string,
  approverUserId: string,
  approverRole: string
): { allowed: boolean; reason: string | null } {
  if (approverRole !== "ADMIN") {
    return {
      allowed: false,
      reason: "Only an active platform ADMIN may co-sign governance approvals.",
    };
  }
  if (requestedByUserId === approverUserId) {
    return {
      allowed: false,
      reason:
        "Four-Eyes Dual-Control rule: a second distinct ADMIN must co-sign this action.",
    };
  }
  return { allowed: true, reason: null };
}

export function deriveDefaultTicketPriority(
  category: SupportTicketCategory
): SupportTicketPriority {
  if (category === "LEGAL_HOLD_NOTICE" || category === "SECURITY_DISCLOSURE") {
    return "URGENT";
  }
  if (
    category === "NDPA_PRIVACY_DELETION" ||
    category === "OBSERVER_PARTNER_INQUIRY"
  ) {
    return "HIGH";
  }
  return "NORMAL";
}
