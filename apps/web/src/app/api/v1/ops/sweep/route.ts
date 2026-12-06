import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canAccessCommandCentreRole, opsRepo } from "@/lib/ops-repo";

export async function POST() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }
  if (!canAccessCommandCentreRole(citizen.user.role)) {
    return NextResponse.json(
      { error: "ADMIN or AUDITOR role required to run operational sweep." },
      { status: 403 }
    );
  }

  try {
    const result = await opsRepo.triggerManualSweep(
      citizen.user.id,
      citizen.user.role
    );
    return NextResponse.json({ data: result });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to execute operational sweeper.",
      },
      { status: 500 }
    );
  }
}
