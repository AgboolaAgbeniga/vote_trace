import { NextRequest, NextResponse } from "next/server";
import type { VerificationDecision } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { verificationRepo } from "@/lib/verification-repo";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    decision?: VerificationDecision;
    rationale?: string;
  } | null;

  if (!body?.decision || !body?.rationale) {
    return NextResponse.json(
      { error: "decision and rationale (minimum 20 characters) are required." },
      { status: 400 }
    );
  }

  try {
    const result = await verificationRepo.submitDecision(
      id,
      citizen.user.id,
      citizen.user.role,
      {
        decision: body.decision,
        rationale: body.rationale,
      }
    );
    return NextResponse.json({ data: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unable to record decision.";
    return NextResponse.json(
      { error: msg },
      { status: msg.toLowerCase().includes("forbidden") ? 403 : 400 }
    );
  }
}
