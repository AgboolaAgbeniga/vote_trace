import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const election = await electoralRepo.getElectionByIdLive(id);

  if (!election) {
    return NextResponse.json(
      { error: `Election '${id}' not found.` },
      { status: 404 }
    );
  }

  const partiesMap = await electoralRepo.getParticipatingPartiesByElectionIdsLive([id]);
  const parties = partiesMap[id] ?? [];
  return NextResponse.json({
    meta: {
      electionId: id,
      electionTitle: election.title,
      participatingPartyCount: parties.length,
    },
    data: parties,
  });
}
