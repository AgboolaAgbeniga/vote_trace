import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const citizen = await authRepo.verifyContactOtp(String(body?.code ?? ""));
    return NextResponse.json({
      meta: { authMode: authRepo.getMode() },
      data: citizen,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to verify code.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
