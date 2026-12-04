import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const citizen = await authRepo.loginWithCredentials({
      identifier: String(body?.identifier ?? ""),
      password: String(body?.password ?? ""),
    });

    return NextResponse.json({
      meta: { authMode: authRepo.getMode() },
      data: citizen,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Invalid login credentials.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
