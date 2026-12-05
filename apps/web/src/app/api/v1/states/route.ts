import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";

export async function GET(request: NextRequest) {
  const zone = request.nextUrl.searchParams.get("zone") ?? undefined;
  const states = await electoralRepo.getStatesLive(zone);
  const meta = electoralRepo.getMetadata();

  return NextResponse.json({
    meta: {
      count: states.length,
      nationalSummary: meta.nationalSummary,
      provider: meta.activeProvider,
    },
    data: states,
  });
}
