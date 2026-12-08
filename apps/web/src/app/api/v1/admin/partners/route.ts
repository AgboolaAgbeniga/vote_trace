import { NextRequest, NextResponse } from "next/server";
import type { PartnerOrgType } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import {
  canAccessAdminControlRoom,
  canMutateGovernance,
  governanceRepo,
} from "@/lib/governance-repo";

export async function GET() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return NextResponse.json({ error: "ADMIN or AUDITOR role required." }, { status: 403 });
  }
  try {
    const orgs = await governanceRepo.adminListPartnerOrgs(citizen.user.role);
    return NextResponse.json({ data: orgs });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list partner organizations." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canMutateGovernance(citizen.user.role)) {
    return NextResponse.json({ error: "Platform ADMIN role required." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const created = await governanceRepo.adminCreatePartnerOrg({
      actorUserId: citizen.user.id,
      actorRole: citizen.user.role,
      name: String(body.name ?? ""),
      shortName: String(body.shortName ?? ""),
      orgType: String(body.orgType ?? "") as PartnerOrgType,
      countryCode: body.countryCode ? String(body.countryCode) : "NG",
      linkedPartyId: body.linkedPartyId ? Number(body.linkedPartyId) : null,
      accreditationReference: body.accreditationReference
        ? String(body.accreditationReference)
        : null,
      officialContactEmail: String(body.officialContactEmail ?? ""),
      websiteUrl: body.websiteUrl ? String(body.websiteUrl) : null,
      missionNotes: body.missionNotes ? String(body.missionNotes) : null,
      isPubliclyListed: Boolean(body.isPubliclyListed),
      rateLimitRpm: body.rateLimitRpm ? Number(body.rateLimitRpm) : 120,
      allowedScopes: Array.isArray(body.allowedScopes)
        ? body.allowedScopes.map(String)
        : undefined,
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed creating partner organization." },
      { status: 400 }
    );
  }
}
