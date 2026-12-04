import { NextRequest, NextResponse } from "next/server";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";
import { authRepo } from "@/lib/auth-repo";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const origin = request.nextUrl.origin;

  if (code && isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(error.message)}`
      );
    }
  }

  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const destination = citizen.primaryPollingUnit ? "/profile" : "/onboarding";
  return NextResponse.redirect(`${origin}${destination}`);
}
