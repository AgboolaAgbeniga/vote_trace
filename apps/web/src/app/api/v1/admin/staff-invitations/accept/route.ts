import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  if (!token.trim()) {
    return NextResponse.json({ error: "Missing staff invite token." }, { status: 400 });
  }
  const preview = await superAdminRepo.previewStaffInvitation(token);
  if (!preview) {
    return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
  }
  return NextResponse.json({ data: preview });
}

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Sign in with your invited email address first." },
      { status: 401 }
    );
  }
  let body: { token?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body.token) {
    return NextResponse.json({ error: "Token is required." }, { status: 400 });
  }

  try {
    const result = await superAdminRepo.acceptStaffInvitation({
      rawToken: body.token,
      userId: citizen.user.id,
      userEmail: citizen.user.email,
    });
    return NextResponse.json({ data: result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not accept staff invitation." },
      { status: 400 }
    );
  }
}
