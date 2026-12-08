import { NextRequest, NextResponse } from "next/server";
import { rowsToCsv } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { canAccessAdminControlRoom } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function GET(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return NextResponse.json({ error: "ADMIN or AUDITOR role required." }, { status: 403 });
  }

  try {
    const data = await superAdminRepo.getOnboardingAnalytics(citizen.user.role);
    if (req.nextUrl.searchParams.get("format") === "csv") {
      const csv = rowsToCsv(
        [
          "stateId",
          "stateName",
          "geopoliticalZone",
          "officialPuCount",
          "onboardedUsers",
          "activeReviewers",
          "priorityTier",
        ],
        data.stateGaps.map((r) => ({ ...r }))
      );
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="votetrace-state-recruitment-gaps.csv"',
        },
      });
    }
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading onboarding analytics." },
      { status: 500 }
    );
  }
}
