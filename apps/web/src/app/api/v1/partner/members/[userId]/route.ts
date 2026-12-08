import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const workspace = await governanceRepo.getPartnerWorkspaceForUser(citizen.user.id);
  if (!workspace.activeOrg) {
    return NextResponse.json({ error: "No active accredited organization." }, { status: 403 });
  }
  const { userId } = await context.params;
  try {
    await governanceRepo.revokePartnerMember({
      organizationId: workspace.activeOrg.id,
      targetUserId: userId,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
    });
    return NextResponse.json({ data: { revoked: true, userId } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed revoking member." },
      { status: 400 }
    );
  }
}
