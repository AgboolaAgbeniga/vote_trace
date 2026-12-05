import { NextRequest, NextResponse } from "next/server";
import { electoralRepo } from "@/lib/electoral-repo";

export async function GET(request: NextRequest) {
  const rawStateId = request.nextUrl.searchParams.get("state_id");
  const stateId = rawStateId ? Number(rawStateId) : undefined;

  if (rawStateId && (Number.isNaN(stateId) || stateId! < 1 || stateId! > 37)) {
    return NextResponse.json(
      { error: "Invalid state_id; expected integer between 1 and 37." },
      { status: 400 }
    );
  }

  const lgas = await electoralRepo.getLocalGovernmentsLive(stateId);
  return NextResponse.json({
    meta: { count: lgas.length, stateId: stateId ?? null },
    data: lgas,
  });
}
