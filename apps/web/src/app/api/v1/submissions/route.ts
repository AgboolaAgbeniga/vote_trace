import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { submissionRepo } from "@/lib/submission-repo";

export async function POST(request: NextRequest) {
  try {
    const citizen = await authRepo.getCurrentCitizen();
    if (!citizen) {
      return NextResponse.json(
        { error: "Authentication required to create a result submission." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const draft = await submissionRepo.createDraft(citizen, {
      electionId: String(body?.electionId ?? ""),
      pollingUnitId: String(body?.pollingUnitId ?? ""),
      usedSavedPollingUnit: Boolean(body?.usedSavedPollingUnit),
      method: body?.method,
      manualTally: body?.manualTally ?? null,
      locationStatus: body?.locationStatus ?? "PERMISSION_UNAVAILABLE",
      distanceToPuMeters:
        typeof body?.distanceToPuMeters === "number"
          ? body.distanceToPuMeters
          : null,
      consentVersion: body?.consentVersion ?? null,
    });

    return NextResponse.json({ data: draft }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to create submission draft.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
