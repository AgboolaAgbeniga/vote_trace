import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function POST(request: NextRequest) {
  try {
    let devGoogleEmail: string | undefined;
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const body = await request.json().catch(() => ({}));
      devGoogleEmail = body?.email;
    }

    const origin = request.nextUrl.origin;
    const { redirectUrl } = await authRepo.initiateGoogleSignIn(
      origin,
      devGoogleEmail
    );

    return NextResponse.json({
      meta: { authMode: authRepo.getMode() },
      data: { redirectUrl },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to start Google sign-in.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
