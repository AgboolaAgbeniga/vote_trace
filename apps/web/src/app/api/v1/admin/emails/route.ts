import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canAccessAdminControlRoom, canMutateGovernance } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return NextResponse.json({ error: "ADMIN or AUDITOR role required." }, { status: 403 });
  }
  const logs = await superAdminRepo.listEmailDeliveryLogs(citizen.user.role);
  return NextResponse.json({ data: logs });
}

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canMutateGovernance(citizen.user.role)) {
    return NextResponse.json({ error: "Platform ADMIN role required." }, { status: 403 });
  }

  let body: {
    toEmail?: string;
    toName?: string;
    fromEmail?: string;
    subject?: string;
    body?: string;
    trackAsThread?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const result = await superAdminRepo.composeAndSendAdminEmail({
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      toEmail: String(body.toEmail ?? ""),
      toName: body.toName ? String(body.toName) : null,
      fromEmail: body.fromEmail ? String(body.fromEmail) : null,
      subject: String(body.subject ?? ""),
      body: String(body.body ?? ""),
      trackAsThread: body.trackAsThread !== false,
    });
    return NextResponse.json({ data: result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed sending email." },
      { status: 400 }
    );
  }
}
