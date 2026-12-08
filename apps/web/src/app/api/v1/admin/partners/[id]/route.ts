import { NextRequest, NextResponse } from "next/server";
import type { PartnerOrgStatus } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { canMutateGovernance, governanceRepo } from "@/lib/governance-repo";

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
    const updated = await governanceRepo.adminUpdatePartnerOrg({
      orgId: id,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      status: body.status ? (String(body.status) as PartnerOrgStatus) : undefined,
      isPubliclyListed:
        typeof body.isPubliclyListed === "boolean" ? body.isPubliclyListed : undefined,
      rateLimitRpm:
        typeof body.rateLimitRpm === "number" ? body.rateLimitRpm : undefined,
      allowedScopes: Array.isArray(body.allowedScopes)
        ? body.allowedScopes.map(String)
        : undefined,
      suspendedReason: body.suspendedReason ? String(body.suspendedReason) : null,
    });
    return NextResponse.json({ data: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed updating partner organization." },
      { status: 400 }
    );
  }
}
