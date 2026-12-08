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
  let body: { decision?: string; decisionNotes?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const decision = String(body.decision ?? "").toUpperCase();
  if (!["APPROVED", "REJECTED"].includes(decision)) {
    return NextResponse.json(
      { error: "decision must be APPROVED or REJECTED." },
      { status: 400 }
    );
  }

  try {
    const result = await superAdminRepo.decideGovernanceApproval({
      approvalId: id,
      decision: decision as "APPROVED" | "REJECTED",
      decisionNotes: body.decisionNotes ?? null,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
    });
    return NextResponse.json({ data: result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed processing approval." },
      { status: 400 }
    );
  }
}
