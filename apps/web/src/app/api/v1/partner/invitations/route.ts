import { NextRequest, NextResponse } from "next/server";
import type { PartnerMemberRole } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const workspace = await governanceRepo.getPartnerWorkspaceForUser(citizen.user.id);
  if (!workspace.activeOrg) {
    return NextResponse.json({ error: "No active accredited organization." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const invite = await governanceRepo.createPartnerInvitation({
      organizationId: workspace.activeOrg.id,
      invitedEmail: String(body.invitedEmail ?? ""),
      memberRole: (String(body.memberRole ?? "OBSERVER_ANALYST") as PartnerMemberRole),
      assignedStateIds: Array.isArray(body.assignedStateIds)
        ? body.assignedStateIds.map(Number)
        : [],
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      expiresInDays: body.expiresInDays ? Number(body.expiresInDays) : 7,
    });
    return NextResponse.json({ data: invite }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed creating invitation." },
      { status: 400 }
    );
  }
}
