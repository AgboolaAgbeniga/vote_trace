import { after, NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { submissionRepo } from "@/lib/submission-repo";
import { verificationRepo } from "@/lib/verification-repo";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const citizen = await authRepo.getCurrentCitizen();
    if (!citizen) {
      return NextResponse.json(
        { error: "Authentication required to confirm a submission." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));

    const receipt = await submissionRepo.confirmSubmission(citizen, id, {
      confirmedByUser: Boolean(body?.confirmedByUser),
      acknowledgeWarnings: Boolean(body?.acknowledgeWarnings),
    });

    // Run non-blocking server-side image derivative, pHash, rules engine, and consensus after response
    after(async () => {
      try {
        await verificationRepo.runPostConfirmProcessing(receipt.id);
      } catch (err) {
        console.error("[confirm.after] Post-confirm processing failed:", err);
      }
    });

    return NextResponse.json({ data: receipt });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to confirm submission.";
    const status = message.includes("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
