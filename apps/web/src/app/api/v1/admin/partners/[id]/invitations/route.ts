import { NextRequest, NextResponse } from "next/server";
import type { PartnerMemberRole } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { canMutateGovernance, governanceRepo } from "@/lib/governance-repo";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canMutateGovernance(citizen.user.role)) {
    return NextResponse.json({ error: "Platform ADMIN role required." }, { status: 403 });
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const invite = await governanceRepo.createPartnerInvitation({
      organizationId: id,
      invitedEmail: String(body.invitedEmail ?? ""),
      memberRole: (String(body.memberRole ?? "ORG_ADMIN") as PartnerMemberRole),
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
