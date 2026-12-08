import { NextRequest, NextResponse } from "next/server";
import type { PartnerOrgType } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";

export async function POST(req: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const created = await governanceRepo.requestPartnerAccreditation({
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
      actorUserId: citizen?.user.id ?? null,
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Accreditation request failed." },
      { status: 400 }
    );
  }
}
