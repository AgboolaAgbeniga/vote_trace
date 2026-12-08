import { NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@votetrace/shared";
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
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    if (body.action === "ANONYMIZE_NDPA") {
      const result = await superAdminRepo.anonymizeUserNdpa({
        targetUserId: id,
        actorUserId: citizen.user.id,
        actorRole: citizen.user.role,
        reason: body.reason ? String(body.reason) : null,
      });
      return NextResponse.json({ data: result });
    }

    const result = await superAdminRepo.updateUserAccount({
      targetUserId: id,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      newRole: body.role ? (String(body.role) as UserRole) : undefined,
      isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      reason: body.reason ? String(body.reason) : null,
    });
    return NextResponse.json({ data: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed updating user account.";
    const status = msg.toLowerCase().includes("conflict") || msg.toLowerCase().includes("last-admin") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
