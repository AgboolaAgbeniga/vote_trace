import { NextRequest, NextResponse } from "next/server";
import type { AnnouncementSeverity } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { canAccessAdminControlRoom, canMutateGovernance } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return NextResponse.json({ error: "ADMIN or AUDITOR role required." }, { status: 403 });
  }
  const list = await superAdminRepo.adminListAnnouncements(citizen.user.role);
  return NextResponse.json({ data: list });
}

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canMutateGovernance(citizen.user.role)) {
    return NextResponse.json({ error: "Platform ADMIN role required." }, { status: 403 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  try {
    const created = await superAdminRepo.createAnnouncement({
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      title: String(body.title ?? ""),
      message: String(body.message ?? ""),
      severity: String(body.severity ?? "INFO") as AnnouncementSeverity,
      ctaLabel: body.ctaLabel ? String(body.ctaLabel) : null,
      ctaHref: body.ctaHref ? String(body.ctaHref) : null,
      endsAt: body.endsAt ? String(body.endsAt) : null,
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed publishing announcement." },
      { status: 400 }
    );
  }
}
