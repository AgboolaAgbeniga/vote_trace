import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canMutateGovernance, governanceRepo } from "@/lib/governance-repo";

export async function DELETE(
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
  let reason: string | null = null;
  try {
    const body = await req.json();
    reason = body?.reason ? String(body.reason) : null;
  } catch {
    reason = null;
  }

  try {
    await governanceRepo.revokePartnerApiKey({
      keyId: id,
      reason,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
    });
    return NextResponse.json({ data: { revoked: true, id } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed revoking API key." },
      { status: 400 }
    );
  }
}
