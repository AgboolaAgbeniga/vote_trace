import { NextRequest, NextResponse } from "next/server";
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
    return NextResponse.json(
      { error: "Platform ADMIN role required to approve or revoke reviewers." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  let body: { decision?: string; decisionNotes?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const decision = String(body.decision ?? "").toUpperCase();
  if (!["APPROVED", "REJECTED", "REVOKED"].includes(decision)) {
    return NextResponse.json(
      { error: "decision must be APPROVED, REJECTED, or REVOKED." },
      { status: 400 }
    );
  }

  try {
    const result = await governanceRepo.decideReviewerApplication({
      applicationId: id,
      decision: decision as "APPROVED" | "REJECTED" | "REVOKED",
      decisionNotes: body.decisionNotes ?? null,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
    });
    return NextResponse.json({ data: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed updating reviewer application.";
    const status = msg.toLowerCase().includes("conflict") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
