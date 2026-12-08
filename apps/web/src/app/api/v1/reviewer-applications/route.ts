import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const app = await governanceRepo.getMyReviewerApplication(citizen.user.id);
  return NextResponse.json({ data: app });
}

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const created = await governanceRepo.submitReviewerApplication({
      userId: citizen.user.id,
      currentRole: citizen.user.role,
      organizationName: body.organizationName ? String(body.organizationName) : null,
      stateIds: Array.isArray(body.stateIds) ? body.stateIds.map(Number) : [],
      languages: Array.isArray(body.languages) ? body.languages.map(String) : ["en"],
      motivation: String(body.motivation ?? ""),
      nonPartisanAttestation: Boolean(body.nonPartisanAttestation),
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed submitting application.";
    const status = msg.toLowerCase().includes("conflict") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
