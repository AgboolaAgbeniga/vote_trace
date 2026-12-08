import { NextRequest, NextResponse } from "next/server";
import type { SupportTicketPriority, SupportTicketStatus } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { canAccessAdminControlRoom, canMutateGovernance } from "@/lib/governance-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return NextResponse.json({ error: "ADMIN or AUDITOR role required." }, { status: 403 });
  }
  const { id } = await context.params;
  const replies = await superAdminRepo.getTicketReplies(citizen.user.role, id);
  return NextResponse.json({ data: replies });
}

export async function PATCH(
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
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  try {
    const res = await superAdminRepo.updateSupportTicket({
      ticketId: id,
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      status: body.status ? (String(body.status) as SupportTicketStatus) : undefined,
      priority: body.priority ? (String(body.priority) as SupportTicketPriority) : undefined,
    });
    return NextResponse.json({ data: res });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed updating ticket." },
      { status: 400 }
    );
  }
}
