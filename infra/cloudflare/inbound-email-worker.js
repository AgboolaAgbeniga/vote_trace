/**
 * VoteTrace Nigeria: Free Cloudflare Email Worker for /admin -> Inbox
 *
 * Forwards incoming @votetrace.ng messages directly to your personal inbox
 * AND posts a structured copy into https://votetrace.ng/api/v1/webhooks/inbound-email
 * so replies and new messages appear inside the /admin Control Room Inbox.
 */

function extractPlainBody(rawEmail) {
  const splitIdx = rawEmail.search(/\r?\n\r?\n/);
  let body = splitIdx >= 0 ? rawEmail.slice(splitIdx).trim() : rawEmail.trim();

  // If multipart MIME, extract first text/plain section when present
  const boundaryMatch = rawEmail.match(/boundary="?([^"\r\n;]+)"?/i);
  if (boundaryMatch?.[1]) {
    const boundary = boundaryMatch[1];
    const parts = rawEmail.split(`--${boundary}`);
    const plainPart = parts.find((p) => /content-type:\s*text\/plain/i.test(p));
    if (plainPart) {
      const partSplit = plainPart.search(/\r?\n\r?\n/);
      if (partSplit >= 0) {
        body = plainPart.slice(partSplit).trim();
      }
    }
  }

  // Decode basic quoted-printable soft line breaks & strip stray HTML tags if any
  body = body
    .replace(/=\r?\n/g, "")
    .replace(/=3D/gi, "=")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s{3,}/g, "\n\n")
    .trim();

  return body.slice(0, 4500) || "(See forwarded copy in personal mailbox)";
}

function parseDisplayName(fromHeader, fallbackEmail) {
  if (!fromHeader) return fallbackEmail;
  const match = fromHeader.match(/^"?([^"<]+)"?\s*<[^>]+>/);
  return match?.[1]?.trim() || fallbackEmail;
}

export default {
  async email(message, env, ctx) {
    // 1. Read raw email stream FIRST before forwarding (ReadableStream is single-use)
    let textBody = "(Unable to read email body)";
    try {
      const rawText = await new Response(message.raw).text();
      textBody = extractPlainBody(rawText);
    } catch (err) {
      console.error("Failed reading raw email stream:", err);
    }

    // 2. Forward copy to founder's verified personal inbox
    if (env.FORWARD_TO_EMAIL) {
      try {
        await message.forward(env.FORWARD_TO_EMAIL);
        console.log("Forwarded email to:", env.FORWARD_TO_EMAIL);
      } catch (err) {
        console.error("message.forward failed:", err);
      }
    }

    // 3. Push structured copy to VoteTrace /admin -> Inbox webhook
    const webhookUrl =
      env.VOTETRACE_INBOUND_WEBHOOK_URL ||
      "https://votetrace.ng/api/v1/webhooks/inbound-email";
    if (!env.INTERNAL_API_SECRET) {
      console.error("INTERNAL_API_SECRET is not set on Cloudflare Email Worker");
      return;
    }

    const fromHeader = message.headers.get("from") || message.from;
    const subject = message.headers.get("subject") || "(No subject)";
    const fromName = parseDisplayName(fromHeader, message.from);

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.INTERNAL_API_SECRET}`,
        },
        body: JSON.stringify({
          fromEmail: message.from,
          fromName,
          toEmail: message.to,
          subject,
          textBody,
        }),
      });
      const resText = await res.text();
      console.log("VoteTrace webhook status:", res.status, resText.slice(0, 200));
    } catch (err) {
      console.error("VoteTrace webhook request failed:", err);
    }
  },
};
