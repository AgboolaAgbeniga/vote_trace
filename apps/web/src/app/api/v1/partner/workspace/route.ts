import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const workspace = await governanceRepo.getPartnerWorkspaceForUser(citizen.user.id);
    return NextResponse.json({ data: workspace });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading partner workspace." },
      { status: 500 }
    );
  }
}
