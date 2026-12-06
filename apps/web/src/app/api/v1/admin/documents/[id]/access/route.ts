import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import {
  canManageSecurityComplianceRole,
  securityIntegrityRepo,
  type DocumentPublicAccessState,
} from "@/lib/security-integrity-repo";

export async function PATCH(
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
    publicAccessState?: DocumentPublicAccessState;
    reason?: string;
  };

  if (!body.publicAccessState || !body.reason) {
    return NextResponse.json(
      { error: "publicAccessState and reason (>= 20 chars) are required." },
      { status: 400 }
    );
  }

  try {
    const result = await securityIntegrityRepo.updateDocumentPublicAccess(
      id,
      citizen.user.id,
      citizen.user.role,
      {
        publicAccessState: body.publicAccessState,
        reason: body.reason,
      }
    );
    return NextResponse.json({ data: result });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to update document access state.",
      },
      { status: 400 }
    );
  }
}
