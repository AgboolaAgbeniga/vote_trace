import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q = sp.get("q") ?? "";
  const stateId = sp.get("state_id") ? Number(sp.get("state_id")) : undefined;
  const lgaId = sp.get("lga_id") ? Number(sp.get("lga_id")) : undefined;
  const wardId = sp.get("ward_id") ? Number(sp.get("ward_id")) : undefined;

  const matches = await electoralRepo.searchPollingUnitsLive(q, {
    stateId,
    lgaId,
    wardId,
  });

  return NextResponse.json({
    meta: { count: matches.length, query: q },
    data: matches,
  });
}
