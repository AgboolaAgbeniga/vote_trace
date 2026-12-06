import { NextRequest, NextResponse } from "next/server";
import type { DiscrepancyReviewStatus } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import {
  canInvestigateDiscrepancyRole,
  reconciliationRepo,
} from "@/lib/reconciliation-repo";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const item = await reconciliationRepo.getDiscrepancyByIdOrCode(id);
    if (!item) {
      return NextResponse.json(
        { error: "Discrepancy report not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: item });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load discrepancy report.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  if (!canInvestigateDiscrepancyRole(citizen.user.role)) {
    return NextResponse.json(
      {
        error: `Role '${citizen.user.role}' cannot update discrepancy investigation status.`,
      },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    status?: DiscrepancyReviewStatus;
    note?: string;
  };

  if (!body.status || !body.note) {
    return NextResponse.json(
      { error: "Both status and a factual note (>= 20 characters) are required." },
      { status: 400 }
    );
  }

  try {
    const updated = await reconciliationRepo.updateDiscrepancyStatus(
      id,
      citizen.user.id,
      citizen.user.role,
      { status: body.status, note: body.note }
    );
    return NextResponse.json({ data: updated });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to update discrepancy report.",
      },
      { status: 400 }
    );
  }
}
