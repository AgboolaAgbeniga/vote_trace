import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function GET(request: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    if (request.nextUrl.searchParams.get("optional") === "1") {
      return NextResponse.json({
        meta: { authenticated: false, authMode: authRepo.getMode() },
        data: null,
      });
    }
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }
  const submissions = await authRepo.getMySubmissions();
  return NextResponse.json({
    meta: { authenticated: true, authMode: authRepo.getMode() },
    data: { ...citizen, submissions },
  });
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const updated = await authRepo.updateProfile({
      displayName: body?.displayName ? String(body.displayName) : undefined,
      preferredLanguage: body?.preferredLanguage,
      phone: body?.phone !== undefined ? String(body.phone) : undefined,
    });

    return NextResponse.json({
      meta: { authMode: authRepo.getMode() },
      data: updated,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to update profile.";
    const status = message.includes("Authentication") ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
