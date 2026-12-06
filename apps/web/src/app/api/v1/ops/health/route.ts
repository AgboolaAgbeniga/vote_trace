import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canAccessCommandCentreRole, opsRepo } from "@/lib/ops-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }
  if (!canAccessCommandCentreRole(citizen.user.role)) {
    return NextResponse.json(
      { error: "ADMIN or AUDITOR role required for Command Centre telemetry." },
      { status: 403 }
    );
  }

  try {
    const telemetry = await opsRepo.getCommandCentreTelemetry(
      citizen.user.role
    );
    return NextResponse.json({ data: telemetry });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load command-centre telemetry.",
      },
      { status: 500 }
    );
  }
}
