import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";

export async function GET(request: NextRequest) {
  const rawLgaId = request.nextUrl.searchParams.get("lga_id");
  const rawStateId = request.nextUrl.searchParams.get("state_id");
  const lgaId = rawLgaId ? Number(rawLgaId) : undefined;
  const stateId = rawStateId ? Number(rawStateId) : undefined;

  if ((rawLgaId && Number.isNaN(lgaId)) || (rawStateId && Number.isNaN(stateId))) {
    return NextResponse.json(
      { error: "Invalid numeric query parameter for lga_id or state_id." },
      { status: 400 }
    );
  }

  const wards = await electoralRepo.getWardsLive(lgaId, stateId);
  return NextResponse.json({
    meta: { count: wards.length, lgaId: lgaId ?? null, stateId: stateId ?? null },
    data: wards,
  });
}
