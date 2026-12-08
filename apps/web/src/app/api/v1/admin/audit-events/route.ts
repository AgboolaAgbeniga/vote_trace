import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canAccessAdminControlRoom, governanceRepo } from "@/lib/governance-repo";

export async function GET(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return NextResponse.json({ error: "ADMIN or AUDITOR role required." }, { status: 403 });
  }
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? 60);
  try {
    const events = await governanceRepo.listGovernanceAuditEvents(
      citizen.user.role,
      Number.isFinite(limit) ? limit : 60
    );
    return NextResponse.json({ data: events });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load audit events." },
      { status: 500 }
    );
  }
}
