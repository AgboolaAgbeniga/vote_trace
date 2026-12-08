import { NextRequest, NextResponse } from "next/server";
import type { SupportTicketCategory } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

const contactRateMap = new Map<string, { startMs: number; count: number }>();

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const now = Date.now();
  const bucket = contactRateMap.get(ip);
  if (!bucket || now - bucket.startMs > 10 * 60 * 1000) {
    contactRateMap.set(ip, { startMs: now, count: 1 });
  } else {
    bucket.count += 1;
    if (bucket.count > 5) {
      return NextResponse.json(
        { error: "Too many messages submitted. Please wait a few minutes." },
        { status: 429 }
      );
    }
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Honeypot field for automated bots
  if (body.websiteHoneypot && String(body.websiteHoneypot).trim().length > 0) {
    return NextResponse.json({ data: { ticketCode: "TKT-2027-ACCEPTED" } }, { status: 201 });
  }

  const citizen = await authRepo.getCurrentCitizen();
  try {
    const created = await superAdminRepo.createSupportTicket({
      category: String(body.category ?? "GENERAL_SUPPORT") as SupportTicketCategory,
      senderName: String(body.senderName ?? ""),
      senderEmail: String(body.senderEmail ?? ""),
      organizationName: body.organizationName ? String(body.organizationName) : null,
      subject: String(body.subject ?? ""),
      messageBody: String(body.messageBody ?? ""),
      userId: citizen?.user.id ?? null,
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed submitting message." },
      { status: 400 }
    );
  }
}
