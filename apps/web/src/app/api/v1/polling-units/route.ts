import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const wardId = sp.get("ward_id") ? Number(sp.get("ward_id")) : undefined;
  const lgaId = sp.get("lga_id") ? Number(sp.get("lga_id")) : undefined;
  const stateId = sp.get("state_id") ? Number(sp.get("state_id")) : undefined;

  if (
    (wardId !== undefined && Number.isNaN(wardId)) ||
    (lgaId !== undefined && Number.isNaN(lgaId)) ||
    (stateId !== undefined && Number.isNaN(stateId))
  ) {
    return NextResponse.json(
      { error: "Invalid numeric filter parameter." },
      { status: 400 }
    );
  }

  const pollingUnits = await electoralRepo.getPollingUnitsLive({ wardId, lgaId, stateId });
  return NextResponse.json({
    meta: { count: pollingUnits.length, wardId: wardId ?? null },
    data: pollingUnits,
  });
}
