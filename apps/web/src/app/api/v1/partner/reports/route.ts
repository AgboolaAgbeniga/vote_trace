import { NextRequest, NextResponse } from "next/server";
import type { ReportScopeLevel, ReportVisibility } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { canAccessAdminControlRoom, governanceRepo } from "@/lib/governance-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const workspace = await governanceRepo.getPartnerWorkspaceForUser(citizen.user.id);
  return NextResponse.json({ data: workspace.reports });
}

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const workspace = await governanceRepo.getPartnerWorkspaceForUser(citizen.user.id);
  const isAdmin = canAccessAdminControlRoom(citizen.user.role);
  if (!workspace.activeOrg && !isAdmin) {
    return NextResponse.json(
      { error: "Accredited partner organization membership or ADMIN role required." },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const report = await governanceRepo.generatePartnerReport({
      organizationId: workspace.activeOrg?.id ?? null,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      title: String(body.title ?? "2027 Election Observation Briefing"),
      electionId: body.electionId ? String(body.electionId) : null,
      scopeLevel: (String(body.scopeLevel ?? "NATIONAL") as ReportScopeLevel),
      stateId: body.stateId ? Number(body.stateId) : null,
      visibility: (String(body.visibility ?? "TOKEN_LINK") as ReportVisibility),
    });
    return NextResponse.json({ data: report }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed generating report." },
      { status: 400 }
    );
  }
}
