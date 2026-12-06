import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import {
  canManageSecurityComplianceRole,
  securityIntegrityRepo,
  type LegalHoldScope,
} from "@/lib/security-integrity-repo";

export async function GET(request: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }
  if (!canManageSecurityComplianceRole(citizen.user.role)) {
    return NextResponse.json(
      { error: "AUDITOR or ADMIN role required." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const includeReleased = searchParams.get("active_only") !== "true";

  try {
    const holds = await securityIntegrityRepo.listLegalHolds(
      citizen.user.role,
      includeReleased
    );
    return NextResponse.json({ data: holds });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list legal holds." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }
  if (!canManageSecurityComplianceRole(citizen.user.role)) {
    return NextResponse.json(
      { error: "AUDITOR or ADMIN role required." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    scope?: LegalHoldScope;
    scopeId?: string;
    electionId?: string | null;
    reason?: string;
    authorityReference?: string | null;
  } | null;

  if (!body?.scope || !body.scopeId || !body.reason) {
    return NextResponse.json(
      { error: "scope, scopeId, and reason (>= 20 chars) are required." },
      { status: 400 }
    );
  }

  try {
    const hold = await securityIntegrityRepo.createLegalHold(
      citizen.user.id,
      citizen.user.role,
      {
        scope: body.scope,
        scopeId: body.scopeId,
        electionId: body.electionId ?? null,
        reason: body.reason,
        authorityReference: body.authorityReference ?? null,
      }
    );
    return NextResponse.json({ data: hold }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to place legal hold." },
      { status: 400 }
    );
  }
}
