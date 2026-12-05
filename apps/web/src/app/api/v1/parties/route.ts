import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? undefined;
  const parties = await electoralRepo.getPoliticalPartiesLive(q);

  return NextResponse.json({
    meta: { count: parties.length },
    data: parties,
  });
}
