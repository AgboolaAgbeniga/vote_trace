import { NextRequest, NextResponse } from "next/server";
import type { ReviewTaskType } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { canClaimTaskType, verificationRepo } from "@/lib/verification-repo";

export async function POST(request: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    taskType?: ReviewTaskType;
  };
  const taskType: ReviewTaskType =
    body.taskType === "ADJUDICATE" ? "ADJUDICATE" : "TRANSCRIBE";

  if (!canClaimTaskType(citizen.user.role, taskType)) {
    return NextResponse.json(
      { error: `Role '${citizen.user.role}' cannot claim ${taskType} tasks.` },
      { status: 403 }
    );
  }

  try {
    const task = await verificationRepo.claimNextTask(
      citizen.user.id,
      citizen.user.role,
      taskType
    );
    return NextResponse.json({
      data: task,
      meta: { taskType, empty: task === null },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to claim task." },
      { status: 400 }
    );
  }
}
