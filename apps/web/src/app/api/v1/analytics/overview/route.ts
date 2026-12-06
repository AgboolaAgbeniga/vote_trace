import { NextRequest, NextResponse } from "next/server";
import { analyticsRepo } from "@/lib/analytics-repo";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const electionId = searchParams.get("election_id") ?? undefined;
  const stateIdRaw = searchParams.get("state_id");
  const stateId =
    stateIdRaw && /^\d+$/.test(stateIdRaw) ? Number(stateIdRaw) : undefined;

  try {
    const overview = await analyticsRepo.getAnalyticsOverview({
      electionId,
      stateId,
    });
    return NextResponse.json({ data: overview });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to compute electoral analytics overview.",
      },
      { status: 500 }
    );
  }
}
