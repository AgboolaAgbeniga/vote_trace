import { NextRequest, NextResponse } from "next/server";
import { submissionRepo } from "@/lib/submission-repo";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const receipt = await submissionRepo.getSubmissionReceipt(id);

  if (!receipt) {
    return NextResponse.json(
      { error: "Submission receipt not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ data: receipt });
}
