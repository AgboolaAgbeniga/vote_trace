import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import {
  canIngestOfficialRole,
  reconciliationRepo,
  type OfficialResultIngestInput,
} from "@/lib/reconciliation-repo";

export async function POST(request: NextRequest) {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  if (!canIngestOfficialRole(citizen.user.role)) {
    return NextResponse.json(
      {
        error: `Role '${citizen.user.role}' cannot ingest official INEC records. ADMIN or AUDITOR role required.`,
      },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | OfficialResultIngestInput
    | null;

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  try {
    if (body.recordType === "POLLING_UNIT") {
      const result = await reconciliationRepo.ingestOfficialPollingUnitResult(
        citizen.user.id,
        citizen.user.role,
        body
      );
      return NextResponse.json({ data: result }, { status: 201 });
    }

    if (body.recordType === "COLLATION") {
      const result = await reconciliationRepo.ingestCollationRecord(
        citizen.user.id,
        citizen.user.role,
        body
      );
      return NextResponse.json({ data: result }, { status: 201 });
    }

    return NextResponse.json(
      { error: "recordType must be 'POLLING_UNIT' or 'COLLATION'." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to ingest official INEC record.",
      },
      { status: 400 }
    );
  }
}
