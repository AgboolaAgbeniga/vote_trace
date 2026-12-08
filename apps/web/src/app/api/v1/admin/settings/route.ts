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
  const settings = await superAdminRepo.getPlatformSettings();
  return NextResponse.json({ data: settings });
}

export async function PATCH(req: NextRequest) {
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
    const updated = await superAdminRepo.updatePlatformSettings({
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      submissionsPaused:
        typeof body.submissionsPaused === "boolean"
          ? body.submissionsPaused
          : undefined,
      submissionsPauseReason: body.submissionsPauseReason
        ? String(body.submissionsPauseReason)
        : null,
      registrationsPaused:
        typeof body.registrationsPaused === "boolean"
          ? body.registrationsPaused
          : undefined,
      registrationsPauseReason: body.registrationsPauseReason
        ? String(body.registrationsPauseReason)
        : null,
      requireDualAdminApproval:
        typeof body.requireDualAdminApproval === "boolean"
          ? body.requireDualAdminApproval
          : undefined,
    });
    return NextResponse.json({ data: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed updating settings." },
      { status: 400 }
    );
  }
}
