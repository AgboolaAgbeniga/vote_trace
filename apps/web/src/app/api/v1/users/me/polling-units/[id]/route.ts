import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const updated = await authRepo.updateSavedPollingUnit(id, {
      pollingUnitId: body?.pollingUnitId
        ? String(body.pollingUnitId)
        : undefined,
      label: body?.label ? String(body.label) : undefined,
      isPrimary:
        body?.isPrimary !== undefined ? Boolean(body.isPrimary) : undefined,
    });

    return NextResponse.json({
      meta: { count: updated.length },
      data: updated,
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Unable to update saved polling unit.";
    const status = message.includes("Authentication") ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
