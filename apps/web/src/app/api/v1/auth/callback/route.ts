import { NextRequest, NextResponse } from "next/server";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";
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

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const origin = resolvePublicOrigin(request);

  if (code && isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(error.message)}`
      );
    }
  }

  const safeNext = sanitizeRelativeNextPath(
    request.cookies.get(OAUTH_NEXT_COOKIE)?.value ?? null
  );

  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    const loginUrl = safeNext
      ? `${origin}/login?next=${encodeURIComponent(safeNext)}`
      : `${origin}/login`;
    return NextResponse.redirect(loginUrl);
  }

  const destination =
    safeNext ?? (citizen.primaryPollingUnit ? "/profile" : "/onboarding");
  const response = NextResponse.redirect(`${origin}${destination}`);
  response.cookies.delete(OAUTH_NEXT_COOKIE);
  return response;
}
