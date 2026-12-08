import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canMutateGovernance } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canMutateGovernance(citizen.user.role)) {
    return NextResponse.json({ error: "Platform ADMIN role required." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const origin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      req.nextUrl.origin;
    const invite = await superAdminRepo.createStaffInvitation({
      invitedEmail: String(body.invitedEmail ?? ""),
      targetRole: String(body.targetRole ?? "AUDITOR") as "ADMIN" | "AUDITOR",
      note: body.note ? String(body.note) : null,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      originUrl: origin,
    });
    return NextResponse.json({ data: invite }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed creating staff invitation." },
      { status: 400 }
    );
  }
}
