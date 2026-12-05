import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { verificationRepo } from "@/lib/verification-repo";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const detail = await verificationRepo.getTaskDetail(
      id,
      citizen.user.id,
      citizen.user.role
    );
    if (!detail) {
      return NextResponse.json({ error: "Review task not found." }, { status: 404 });
    }
    return NextResponse.json({ data: detail });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Forbidden";
    return NextResponse.json(
      { error: msg },
      { status: msg.toLowerCase().includes("forbidden") ? 403 : 400 }
    );
  }
}
