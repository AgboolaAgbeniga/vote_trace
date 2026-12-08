import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  if (!token.trim()) {
    return NextResponse.json({ error: "Missing invite token." }, { status: 400 });
  }
  const preview = await governanceRepo.previewPartnerInvitation(token);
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
    return NextResponse.json({ error: "Invitation token required." }, { status: 400 });
  }

  try {
    const result = await governanceRepo.acceptPartnerInvitation({
      rawToken: body.token,
      userId: citizen.user.id,
      userEmail: citizen.user.email,
      userRole: citizen.user.role,
    });
    return NextResponse.json({ data: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not accept invitation.";
    const status = msg.toLowerCase().includes("conflict") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
