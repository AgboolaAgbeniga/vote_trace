import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const shareToken = req.nextUrl.searchParams.get("token");
  const citizen = await authRepo.getCurrentCitizen();

  try {
    const report = await governanceRepo.getVerifiableReport({
      reportCode: code,
      shareToken,
      viewerUserId: citizen?.user.id ?? null,
      viewerRole: citizen?.user.role ?? null,
    });
    if (!report) {
      return NextResponse.json({ error: "Report not found or expired." }, { status: 404 });
    }
    return NextResponse.json(
      { data: report },
      {
        headers: {
          "X-VoteTrace-Snapshot-SHA256": report.snapshotSha256,
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_REPORT") {
      return NextResponse.json(
        { error: "Access denied. This briefing requires organization membership or a valid share link token." },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading report." },
      { status: 500 }
    );
  }
}
