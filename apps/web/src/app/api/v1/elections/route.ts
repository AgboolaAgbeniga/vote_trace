import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";
import type { ElectionCategory } from "@votetrace/shared";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const year = sp.get("year") ? Number(sp.get("year")) : undefined;
  const category = (sp.get("category") as ElectionCategory | null) ?? undefined;
  const stateId = sp.get("state_id") ? Number(sp.get("state_id")) : undefined;

  const elections = electoralRepo.getElections({ year, category, stateId });
  return NextResponse.json({
    meta: { count: elections.length },
    data: elections,
  });
}
