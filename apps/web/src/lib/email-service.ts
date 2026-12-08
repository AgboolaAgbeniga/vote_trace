import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

export interface SendEmailInput {
  toEmail: string;
  toName?: string | null;
  fromEmail?: string | null;
  replyToEmail?: string | null;
  subject: string;
  textContent: string;
  templateCategory: string;
  relatedEntityId?: string | null;
  actorUserId?: string | null;
}

export interface SendEmailResult {
  logId: string | null;
  status: "SENT" | "FAILED" | "LOGGED_ONLY";
  providerMessageId: string | null;
  errorMessage: string | null;
}

const DEFAULT_ALLOWED_SENDERS = [
  "admin@votetrace.ng",
  "agboola@votetrace.ng",
  "no-reply@votetrace.ng",
];

export function isBrevoApiConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY?.trim());
}

export function getAllowedBrevoSenders(): string[] {
  const defaultSender =
    process.env.BREVO_SENDER_EMAIL?.trim().toLowerCase() || "admin@votetrace.ng";
  const raw = process.env.BREVO_ALLOWED_SENDERS?.trim();
  const parsed = raw
    ? raw
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter((s) => s.includes("@"))
    : [...DEFAULT_ALLOWED_SENDERS];

  const out: string[] = [];
  for (const addr of [defaultSender, ...parsed]) {
    if (addr && !out.includes(addr)) out.push(addr);
  }
  return out;
}

/**
 * Dispatches a transactional email via Brevo's HTTPS REST API
 * (POST https://api.brevo.com/v3/smtp/email) with zero extra npm dependencies,
 * and logs every attempt into public.email_delivery_logs for audit & retry.
 */
export async function sendTransactionalEmail(
  input: SendEmailInput
): Promise<SendEmailResult> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const allowedSenders = getAllowedBrevoSenders();
  const requestedFrom = input.fromEmail?.trim().toLowerCase();
  const senderEmail =
    requestedFrom && allowedSenders.includes(requestedFrom)
      ? requestedFrom
      : allowedSenders[0] || "admin@votetrace.ng";
  const senderName =
    process.env.BREVO_SENDER_NAME?.trim() || "VoteTrace Nigeria";

  let status: "SENT" | "FAILED" | "LOGGED_ONLY" = "LOGGED_ONLY";
  let providerMessageId: string | null = null;
  let errorMessage: string | null = null;

  if (!apiKey) {
    errorMessage =
      "BREVO_API_KEY is not configured in environment. Saved as LOGGED_ONLY for manual or retry dispatch.";
  } else {
    try {
      const payload: Record<string, unknown> = {
        sender: { name: senderName, email: senderEmail },
        to: [
          {
            email: input.toEmail.trim(),
            name: input.toName?.trim() || input.toEmail.trim(),
          },
        ],
        subject: input.subject.trim().slice(0, 240),
        textContent: input.textContent,
      };
      if (input.replyToEmail?.trim()) {
        payload.replyTo = { name: senderName, email: input.replyToEmail.trim() };
      }

      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15_000),
      });

      const bodyText = await res.text();
      if (res.ok) {
        status = "SENT";
        try {
          const parsed = JSON.parse(bodyText);
          providerMessageId = parsed?.messageId ? String(parsed.messageId) : null;
        } catch {
          providerMessageId = null;
        }
      } else {
        status = "FAILED";
        errorMessage = `Brevo HTTP ${res.status}: ${bodyText.slice(0, 240)}`;
      }
    } catch (err) {
      status = "FAILED";
      errorMessage =
        err instanceof Error ? err.message : "Network error contacting Brevo API";
    }
  }

  let logId: string | null = null;
  if (isSupabaseServiceRoleConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data } = await admin
      .from("email_delivery_logs")
      .insert({
        recipient_email: input.toEmail.trim().toLowerCase(),
        subject: input.subject.trim().slice(0, 240),
        body_text: input.textContent,
        template_category: input.templateCategory,
        related_entity_id: input.relatedEntityId ?? null,
        provider: "BREVO_API",
        status,
        provider_message_id: providerMessageId,
        error_message: errorMessage,
        attempt_count: 1,
        created_by: input.actorUserId ?? null,
      })
      .select("id")
      .maybeSingle();
    if (data?.id) logId = String(data.id);
  }

  return { logId, status, providerMessageId, errorMessage };
}
