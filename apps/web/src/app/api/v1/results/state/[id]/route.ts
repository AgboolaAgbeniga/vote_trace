import { NextRequest, NextResponse } from "next/server";
import { resultsRepo } from "@/lib/results-repo";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const stateId = Number(id);
  if (Number.isNaN(stateId) || stateId < 1 || stateId > 37) {
    return NextResponse.json(
      { error: "Invalid state id; expected integer 1 to 37." },
      { status: 400 }
    );
  }
  const electionId = request.nextUrl.searchParams.get("election_id") ?? undefined;
  const breakdown = await resultsRepo.getStateBreakdown(stateId, electionId);
  if (!breakdown) {
    return NextResponse.json({ error: "State not found." }, { status: 404 });
  }
  return NextResponse.json({ data: breakdown });
}
