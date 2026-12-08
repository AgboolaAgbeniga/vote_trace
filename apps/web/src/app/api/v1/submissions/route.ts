import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { submissionRepo } from "@/lib/submission-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function POST(request: NextRequest) {
  try {
    const citizen = await authRepo.getCurrentCitizen();
    if (!citizen) {
      return NextResponse.json(
        { error: "Authentication required to create a result submission." },
        { status: 401 }
      );
    }

    const platformSettings = await superAdminRepo.getPlatformSettings();
    if (platformSettings.submissionsPaused && citizen.user.role !== "ADMIN") {
      return NextResponse.json(
        {
          error:
            platformSettings.submissionsPauseReason ||
            "Result submissions are temporarily paused for emergency maintenance. Public dashboards remain online.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-real-ip") ||
      null;
    const gpsCoordinates =
      body?.gpsCoordinates &&
      typeof body.gpsCoordinates.lat === "number" &&
      typeof body.gpsCoordinates.lng === "number"
        ? {
            lat: body.gpsCoordinates.lat,
            lng: body.gpsCoordinates.lng,
            accuracyMeters:
              typeof body.gpsCoordinates.accuracyMeters === "number"
                ? body.gpsCoordinates.accuracyMeters
                : null,
          }
        : null;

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
      gpsCoordinates,
      requestMetadata: {
        userAgent: request.headers.get("user-agent"),
        clientIp,
      },
    });

    return NextResponse.json({ data: draft }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to create submission draft.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
