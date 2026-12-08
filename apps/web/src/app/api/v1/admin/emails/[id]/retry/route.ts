import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canMutateGovernance } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function POST(
  _req: Request,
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
  try {
    const res = await superAdminRepo.retryEmailDelivery(
      id,
      citizen.user.id,
      citizen.user.role
    );
    return NextResponse.json({ data: res });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed retrying email." },
      { status: 400 }
    );
  }
}
