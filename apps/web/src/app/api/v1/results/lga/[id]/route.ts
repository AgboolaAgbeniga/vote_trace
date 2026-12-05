import { NextRequest, NextResponse } from "next/server";
import { resultsRepo } from "@/lib/results-repo";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const lgaId = Number(id);
  if (Number.isNaN(lgaId) || lgaId < 1) {
    return NextResponse.json({ error: "Invalid LGA id." }, { status: 400 });
  }
  const electionId = request.nextUrl.searchParams.get("election_id") ?? undefined;
  const breakdown = await resultsRepo.getLgaBreakdown(lgaId, electionId);
  if (!breakdown) {
    return NextResponse.json({ error: "LGA not found." }, { status: 404 });
  }
  return NextResponse.json({ data: breakdown });
}
