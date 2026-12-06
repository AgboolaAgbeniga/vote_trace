import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import {
  canManageSecurityComplianceRole,
  securityIntegrityRepo,
} from "@/lib/security-integrity-repo";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }
  if (!canManageSecurityComplianceRole(citizen.user.role)) {
    return NextResponse.json(
      { error: "AUDITOR or ADMIN role required." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    releaseReason?: string;
  };

  if (!body.releaseReason) {
    return NextResponse.json(
      { error: "releaseReason (>= 20 chars) is required." },
      { status: 400 }
    );
  }

  try {
    const released = await securityIntegrityRepo.releaseLegalHold(
      id,
      citizen.user.id,
      citizen.user.role,
      body.releaseReason
    );
    return NextResponse.json({ data: released });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to release legal hold.",
      },
      { status: 400 }
    );
  }
}
