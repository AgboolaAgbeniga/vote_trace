import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";
import type { ElectionCategory } from "@votetrace/shared";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const electionId = sp.get("election_id") ?? undefined;
  const category = (sp.get("category") as ElectionCategory | null) ?? undefined;
  const partyId = sp.get("party_id") ? Number(sp.get("party_id")) : undefined;
  const stateId = sp.get("state_id") ? Number(sp.get("state_id")) : undefined;
  const includeHistory = sp.get("include_history") === "true";
  const query = sp.get("q") ?? undefined;

  const candidacies = await electoralRepo.getCandidaciesLive({
    electionId,
    category,
    partyId,
    stateId,
    includeHistory,
    query,
  });

  return NextResponse.json({
    meta: { count: candidacies.length, includeHistory },
    data: candidacies,
  });
}
