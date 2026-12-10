import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { sanitizeRelativeNextPath } from "@/lib/partner-invite-utils";

const OAUTH_NEXT_COOKIE = "vt_oauth_next";

function resolvePublicOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  if (configured && !configured.includes("0.0.0.0")) {
    return configured;
  }
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  if (forwardedHost && !forwardedHost.includes("0.0.0.0")) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

export async function POST(request: NextRequest) {
  try {
    let devGoogleEmail: string | undefined;
    let safeNextPath: string | null = null;
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const body = await request.json().catch(() => ({}));
      devGoogleEmail = body?.email;
      safeNextPath = sanitizeRelativeNextPath(body?.next ?? null);
    }

    const origin = resolvePublicOrigin(request);
    const { redirectUrl } = await authRepo.initiateGoogleSignIn(
      origin,
      devGoogleEmail
    );

    const response = NextResponse.json({
      meta: { authMode: authRepo.getMode() },
      data: { redirectUrl },
    });

    if (safeNextPath) {
      response.cookies.set(OAUTH_NEXT_COOKIE, safeNextPath, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 600,
        secure: process.env.NODE_ENV === "production",
      });
    } else {
      response.cookies.delete(OAUTH_NEXT_COOKIE);
    }

    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to start Google sign-in.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
