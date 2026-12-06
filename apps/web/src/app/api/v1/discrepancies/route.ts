import { NextRequest, NextResponse } from "next/server";
import type {
  ComparisonLevel,
  DiscrepancyCategory,
  DiscrepancyReviewStatus,
} from "@votetrace/shared";
import { reconciliationRepo } from "@/lib/reconciliation-repo";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const electionId = searchParams.get("election_id") ?? undefined;
  const stateIdRaw = searchParams.get("state_id");
  const stateId =
    stateIdRaw && /^\d+$/.test(stateIdRaw) ? Number(stateIdRaw) : undefined;
  const level = (searchParams.get("level") ?? undefined) as
    | ComparisonLevel
    | undefined;
  const status = (searchParams.get("status") ?? undefined) as
    | DiscrepancyReviewStatus
    | undefined;
  const category = (searchParams.get("category") ?? undefined) as
    | DiscrepancyCategory
    | undefined;
  const limitRaw = searchParams.get("limit");
  const limit =
    limitRaw && /^\d+$/.test(limitRaw) ? Number(limitRaw) : undefined;

  try {
    const items = await reconciliationRepo.listDiscrepancies({
      electionId,
      stateId,
      level,
      status,
      category,
      limit,
    });
    return NextResponse.json({
      data: items,
      meta: {
        count: items.length,
        neutralityNotice:
          "VoteTrace Nigeria publishes strictly numerical and documentary differences without alleging fraud or declaring election winners.",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to query discrepancy reports.",
      },
      { status: 500 }
    );
  }
}
