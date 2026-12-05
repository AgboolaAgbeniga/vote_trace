import { NextRequest, NextResponse } from "next/server";
import type { TranscriptionLegibility } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { verificationRepo } from "@/lib/verification-repo";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    legibility?: TranscriptionLegibility;
    observedFormCode?: string | null;
    observedPuCode?: string | null;
    accreditedVoters?: number | null;
    totalValidVotes?: number | null;
    rejectedVotes?: number | null;
    totalVotesCast?: number | null;
    partyVotes?: Array<{ partyId: number; votes: number; wordsDisagree?: boolean }>;
    wordsFiguresAgree?: boolean;
    secondsSpent?: number;
    notes?: string;
  } | null;

  if (!body || !body.legibility) {
    return NextResponse.json(
      { error: "legibility is required." },
      { status: 400 }
    );
  }

  try {
    const resolution = await verificationRepo.submitTranscription(
      id,
      citizen.user.id,
      citizen.user.role,
      {
        legibility: body.legibility,
        observedFormCode: body.observedFormCode ?? null,
        observedPuCode: body.observedPuCode ?? null,
        accreditedVoters: body.accreditedVoters ?? null,
        totalValidVotes: body.totalValidVotes ?? null,
        rejectedVotes: body.rejectedVotes ?? null,
        totalVotesCast: body.totalVotesCast ?? null,
        partyVotes: Array.isArray(body.partyVotes) ? body.partyVotes : [],
        wordsFiguresAgree: body.wordsFiguresAgree ?? true,
        secondsSpent: body.secondsSpent,
        notes: body.notes,
      }
    );
    return NextResponse.json({ data: resolution });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unable to save transcription.";
    return NextResponse.json(
      { error: msg },
      { status: msg.toLowerCase().includes("forbidden") ? 403 : 400 }
    );
  }
}
