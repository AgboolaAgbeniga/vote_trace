import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { superAdminRepo } from "@/lib/super-admin-repo";

function secretsMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.INTERNAL_API_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "INTERNAL_API_SECRET is not configured on this server." },
      { status: 503 }
    );
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const headerToken = req.headers.get("x-internal-secret")?.trim() ?? "";
  const provided = bearerToken || headerToken;

  if (!provided || !secretsMatch(provided, expectedSecret)) {
    return NextResponse.json({ error: "Unauthorized webhook token." }, { status: 401 });
  }

  let body: {
    fromEmail?: string;
    fromName?: string | null;
    toEmail?: string;
    subject?: string;
    textBody?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const result = await superAdminRepo.ingestInboundEmail({
      fromEmail: String(body.fromEmail ?? ""),
      fromName: body.fromName ? String(body.fromName) : null,
      toEmail: String(body.toEmail ?? ""),
      subject: String(body.subject ?? ""),
      textBody: String(body.textBody ?? ""),
    });
    return NextResponse.json({ data: result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed ingesting inbound email." },
      { status: 400 }
    );
  }
}
