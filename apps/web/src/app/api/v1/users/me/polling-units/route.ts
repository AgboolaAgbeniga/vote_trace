import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    meta: {
      count: citizen.savedPollingUnits.length,
      primaryPollingUnitId: citizen.primaryPollingUnit?.pollingUnitId ?? null,
    },
    data: citizen.savedPollingUnits,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const saved = await authRepo.savePollingUnitPreference({
      pollingUnitId: String(body?.pollingUnitId ?? ""),
      label: body?.label ? String(body.label) : undefined,
      isPrimary:
        body?.isPrimary !== undefined ? Boolean(body.isPrimary) : true,
    });

    return NextResponse.json(
      {
        meta: { count: saved.length },
        data: saved,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Unable to save polling-unit preference.";
    const status = message.includes("Authentication") ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
