import { NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { submissionRepo } from "@/lib/submission-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const submissions = await submissionRepo.listUserSubmissions(citizen.user.id);
  return NextResponse.json({
    meta: { count: submissions.length },
    data: submissions,
  });
}
