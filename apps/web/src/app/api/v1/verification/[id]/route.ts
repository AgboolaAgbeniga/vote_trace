import { NextRequest, NextResponse } from "next/server";
import { verificationRepo } from "@/lib/verification-repo";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const details = await verificationRepo.getVerificationDetails(id);
  if (!details) {
    return NextResponse.json(
      { error: "Verification record not found for this submission." },
      { status: 404 }
    );
  }

  return NextResponse.json({ data: details });
}
