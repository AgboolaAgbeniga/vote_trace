export const PUBLIC_CONSUMER_EMAIL_DOMAINS = new Set<string>([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.uk",
  "ymail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
  "zoho.com",
  "yandex.com",
]);

export function getEmailDomain(email: string): string | null {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf("@");
  if (atIndex <= 0 || atIndex === normalized.length - 1) {
    return null;
  }
  return normalized.slice(atIndex + 1);
}

export function isInstitutionalDomain(email: string): boolean {
  const domain = getEmailDomain(email);
  return domain !== null && !PUBLIC_CONSUMER_EMAIL_DOMAINS.has(domain);
}

export function isEmailEligibleForPartnerInvite(
  userEmail: string,
  invitedEmail: string
): boolean {
  const normalizedUser = userEmail.trim().toLowerCase();
  const normalizedInvite = invitedEmail.trim().toLowerCase();

  const userDomain = getEmailDomain(normalizedUser);
  const inviteDomain = getEmailDomain(normalizedInvite);
  if (!userDomain || !inviteDomain) {
    return false;
  }

  if (normalizedUser === normalizedInvite) {
    return true;
  }

  if (isInstitutionalDomain(normalizedInvite) && userDomain === inviteDomain) {
    return true;
  }

  return false;
}

export function sanitizeRelativeNextPath(
  rawNext: string | null | undefined
): string | null {
  if (!rawNext) return null;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  if (trimmed.includes("\r") || trimmed.includes("\n")) {
    return null;
  }
  return trimmed;
}
