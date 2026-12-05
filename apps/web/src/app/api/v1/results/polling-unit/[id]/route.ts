import { NextRequest, NextResponse } from "next/server";
import { resultsRepo } from "@/lib/results-repo";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const sp = request.nextUrl.searchParams;
  const electionId = sp.get("election_id") ?? undefined;
  const format = sp.get("format");

  if (format === "evidence_bundle") {
    const bundle = await resultsRepo.buildEvidenceBundle(id, electionId);
    if (!bundle) {
      return NextResponse.json(
        { error: "Polling unit not found." },
        { status: 404 }
      );
    }
    const puCode =
      (bundle.pollingUnit as { puCode?: string } | undefined)?.puCode ?? id;
    return new NextResponse(JSON.stringify(bundle, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="votetrace-evidence-${puCode}.json"`,
      },
    });
  }

  const detail = await resultsRepo.getPollingUnitDetail(id, electionId);
  if (!detail) {
    return NextResponse.json(
      { error: "Polling unit not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ data: detail });
}
