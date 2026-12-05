import { NextRequest, NextResponse } from "next/server";
import { resultsRepo } from "@/lib/results-repo";

export async function GET(request: NextRequest) {
  const electionId = request.nextUrl.searchParams.get("election_id") ?? undefined;
  const overview = await resultsRepo.getNationalOverview(electionId);
  return NextResponse.json({ data: overview });
}
