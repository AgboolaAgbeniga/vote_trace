import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { canMutateGovernance } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canMutateGovernance(citizen.user.role)) {
    return NextResponse.json({ error: "Platform ADMIN role required." }, { status: 403 });
  }
  const { id } = await context.params;
  let body: { body?: string; isInternalNote?: boolean; fromEmail?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const result = await superAdminRepo.replyToSupportTicket({
      ticketId: id,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      body: String(body.body ?? ""),
      isInternalNote: Boolean(body.isInternalNote),
      fromEmail: body.fromEmail ? String(body.fromEmail) : null,
    });
    return NextResponse.json({ data: result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed sending reply." },
      { status: 400 }
    );
  }
}
