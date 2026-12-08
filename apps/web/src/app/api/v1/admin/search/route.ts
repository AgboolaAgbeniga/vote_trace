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
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const results = await superAdminRepo.globalAdminSearch(citizen.user.role, q);
  return NextResponse.json({ data: results });
}
