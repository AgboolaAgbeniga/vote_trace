import { NextRequest, NextResponse } from "next/server";
import { MAX_ASSISTANT_QUERY_LENGTH } from "@votetrace/shared";
import { analyticsRepo } from "@/lib/analytics-repo";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    query?: string;
    electionId?: string;
    stateId?: number | string | null;
  } | null;

  if (!body || typeof body.query !== "string" || !body.query.trim()) {
    return NextResponse.json(
      { error: "A non-empty query string is required." },
      { status: 400 }
    );
  }

  if (body.query.trim().length > MAX_ASSISTANT_QUERY_LENGTH) {
    return NextResponse.json(
      {
        error: `Query exceeds maximum length of ${MAX_ASSISTANT_QUERY_LENGTH} characters.`,
      },
      { status: 400 }
    );
  }

  const parsedStateId =
    typeof body.stateId === "number" && Number.isInteger(body.stateId)
      ? body.stateId
      : typeof body.stateId === "string" && /^\d+$/.test(body.stateId)
      ? Number(body.stateId)
      : undefined;

  try {
    const response = await analyticsRepo.answerAssistantQuery(body.query, {
      electionId: body.electionId,
      stateId: parsedStateId,
    });
    return NextResponse.json({ data: response });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to process grounded civic query.",
      },
      { status: 400 }
    );
  }
}
