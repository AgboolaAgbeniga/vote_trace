import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const election = electoralRepo.getElectionById(id);

  if (!election) {
    return NextResponse.json(
      { error: `Election '${id}' not found.` },
      { status: 404 }
    );
  }

  const includeHistory =
    request.nextUrl.searchParams.get("include_history") === "true";

  const candidacies = electoralRepo.getCandidacies({
    electionId: id,
    includeHistory,
  });

  return NextResponse.json({
    meta: {
      electionId: id,
      electionTitle: election.title,
      includeHistory,
      count: candidacies.length,
    },
    data: candidacies,
  });
}
