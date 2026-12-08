import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canMutateGovernance } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function PATCH(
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
  let body: { isActive?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  try {
    const res = await superAdminRepo.toggleAnnouncement({
      id,
      isActive: Boolean(body.isActive),
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
    });
    return NextResponse.json({ data: res });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed toggling announcement." },
      { status: 400 }
    );
  }
}
