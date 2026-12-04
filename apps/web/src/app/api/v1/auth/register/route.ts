import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { citizen, devOtpHint } = await authRepo.registerWithCredentials({
      displayName: String(body?.displayName ?? ""),
      email: body?.email ? String(body.email) : undefined,
      phone: body?.phone ? String(body.phone) : undefined,
      password: String(body?.password ?? ""),
    });

    return NextResponse.json(
      {
        meta: {
          authMode: authRepo.getMode(),
          devOtpHint: devOtpHint ?? null,
        },
        data: citizen,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to register account.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
