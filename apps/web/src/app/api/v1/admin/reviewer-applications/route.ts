import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canAccessAdminControlRoom, governanceRepo } from "@/lib/governance-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return NextResponse.json({ error: "ADMIN or AUDITOR role required." }, { status: 403 });
  }
  try {
    const applications = await governanceRepo.listReviewerApplications(citizen.user.role);
    return NextResponse.json({ data: applications });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list reviewer applications." },
      { status: 500 }
    );
  }
}
