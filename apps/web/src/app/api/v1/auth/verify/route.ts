import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await authRepo.verifyContactOtp(String(body?.code ?? ""), {
      email: typeof body?.email === "string" ? body.email : null,
      phone: typeof body?.phone === "string" ? body.phone : null,
    });
    return NextResponse.json({
      meta: {
        authMode: authRepo.getMode(),
        verified: result.verified,
        hasSession: result.hasSession,
      },
      data: result.citizen,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to verify code.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
