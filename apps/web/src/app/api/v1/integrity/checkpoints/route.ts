import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import {
  canManageSecurityComplianceRole,
  securityIntegrityRepo,
} from "@/lib/security-integrity-repo";

export async function GET() {
  try {
    const [chainHealth, checkpoints] = await Promise.all([
      securityIntegrityRepo.verifyAuditChainStatus(),
      securityIntegrityRepo.listCheckpoints(25),
    ]);
    return NextResponse.json({
      data: { chainHealth, checkpoints },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load integrity checkpoints.",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }
  if (!canManageSecurityComplianceRole(citizen.user.role)) {
    return NextResponse.json(
      { error: "AUDITOR or ADMIN role required to anchor a checkpoint." },
      { status: 403 }
    );
  }

  try {
    const result = await securityIntegrityRepo.buildAndAnchorCheckpoint(
      citizen.user.id,
      citizen.user.role
    );
    return NextResponse.json({ data: result }, { status: result.created ? 201 : 200 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to anchor Merkle checkpoint.",
      },
      { status: 400 }
    );
  }
}
