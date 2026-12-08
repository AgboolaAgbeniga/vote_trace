import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canAccessAdminControlRoom } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function GET(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return NextResponse.json({ error: "ADMIN or AUDITOR role required." }, { status: 403 });
  }
  const status = req.nextUrl.searchParams.get("status") ?? undefined;
  const list = await superAdminRepo.listSupportTickets(citizen.user.role, status);
  return NextResponse.json({ data: list });
}
