import { NextRequest, NextResponse } from "next/server";
import {
  buildReportMandatoryDisclaimer,
  computeReportSnapshotSha256,
  rowsToCsv,
  type PartnerApiScope,
} from "@votetrace/shared";
import { authenticatePartnerFeedRequest } from "@/lib/partner-api-auth";
import { reconciliationRepo } from "@/lib/reconciliation-repo";
import { resultsRepo } from "@/lib/results-repo";
import { securityIntegrityRepo } from "@/lib/security-integrity-repo";

const DATASET_SCOPE_MAP: Record<string, PartnerApiScope> = {
  coverage: "read:coverage",
  results: "read:results",
  discrepancies: "read:discrepancies",
  "integrity-checkpoints": "read:integrity_checkpoints",
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ dataset: string }> }
) {
  const { dataset } = await context.params;
  const requiredScope = DATASET_SCOPE_MAP[dataset];
  if (!requiredScope) {
    return NextResponse.json(
      {
        error:
          "Unknown dataset. Allowed datasets: coverage, results, discrepancies, integrity-checkpoints.",
      },
      { status: 404 }
    );
  }

  const format = (req.nextUrl.searchParams.get("format") ?? "json").toLowerCase();
  const effectiveScope: PartnerApiScope =
    format === "csv" || format === "jsonl" ? "export:bulk" : requiredScope;

  const auth = await authenticatePartnerFeedRequest(req, effectiveScope);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: auth.headers }
    );
  }

  const electionId = req.nextUrl.searchParams.get("election_id") ?? undefined;
  const stateIdRaw = req.nextUrl.searchParams.get("state_id");
  const stateId = stateIdRaw ? Number(stateIdRaw) : undefined;
  const generatedAt = new Date().toISOString();
  const checkpoints = await securityIntegrityRepo.listCheckpoints(1);
  const latestCheckpoint = checkpoints[0]?.checkpointCode ?? "NONE";

  let rows: Array<Record<string, unknown>> = [];
  let columns: string[] = [];

  if (dataset === "coverage") {
    const overview = await resultsRepo.getNationalOverview(electionId);
    const states = stateId
      ? overview.states.filter((s) => s.stateId === stateId)
      : overview.states;
    columns = [
      "stateId",
      "inecCode",
      "name",
      "geopoliticalZone",
      "officialLgaCount",
      "officialWardCount",
      "officialPuCount",
      "reportingPuCount",
      "submissionCount",
      "corroboratedPuCount",
      "underVerificationPuCount",
      "conflictingPuCount",
      "coveragePct",
      "dominantState",
    ];
    rows = states.map((s) => ({ ...s }));
  } else if (dataset === "results") {
    const overview = await resultsRepo.getNationalOverview(electionId);
    columns = [
      "submissionId",
      "evidenceReferenceNo",
      "electionId",
      "electionTitle",
      "pollingUnitCode",
      "pollingUnitName",
      "stateName",
      "lgaName",
      "method",
      "status",
      "manualComparisonStatus",
      "serverReceivedAt",
    ];
    rows = overview.recentEvidence.map((item) => ({
      submissionId: item.submissionId,
      evidenceReferenceNo: item.evidenceReferenceNo,
      electionId: item.electionId,
      electionTitle: item.electionTitle,
      pollingUnitCode: item.pollingUnitCode,
      pollingUnitName: item.pollingUnitName,
      stateName: item.stateName,
      lgaName: item.lgaName,
      method: item.method,
      status: item.status,
      manualComparisonStatus: item.manualComparisonStatus,
      serverReceivedAt: item.serverReceivedAt,
    }));
  } else if (dataset === "discrepancies") {
    const items = await reconciliationRepo.listDiscrepancies({
      electionId,
      stateId,
      limit: 250,
    });
    columns = [
      "discrepancyCode",
      "comparisonLevel",
      "category",
      "humanReviewStatus",
      "stateName",
      "lgaName",
      "pollingUnitCode",
      "maxPartyDelta",
      "createdAt",
    ];
    rows = items.map((d) => ({
      discrepancyCode: d.discrepancyCode,
      comparisonLevel: d.comparisonLevel,
      category: d.discrepancyCategory,
      humanReviewStatus: d.humanReviewStatus,
      stateName: d.stateName,
      lgaName: d.lgaName,
      pollingUnitCode: d.pollingUnitCode,
      maxPartyDelta: d.maxAbsolutePartyDelta,
      createdAt: d.detectedAt,
    }));
  } else if (dataset === "integrity-checkpoints") {
    const list = await securityIntegrityRepo.listCheckpoints(100);
    columns = [
      "checkpointCode",
      "fromAuditId",
      "toAuditId",
      "leafCount",
      "merkleRoot",
      "rfc3161Status",
      "externalAnchorStatus",
      "createdAt",
    ];
    rows = list.map((c) => ({
      checkpointCode: c.checkpointCode,
      fromAuditId: c.fromAuditId,
      toAuditId: c.toAuditId,
      leafCount: c.leafCount,
      merkleRoot: c.merkleRoot,
      rfc3161Status: c.rfc3161Status,
      externalAnchorStatus: c.externalAnchorStatus,
      createdAt: c.createdAt,
    }));
  }

  const envelope = {
    dataset,
    generatedAt,
    organizationCode: auth.context.organizationCode,
    checkpointCode: latestCheckpoint,
    disclaimer: buildReportMandatoryDisclaimer(generatedAt),
    count: rows.length,
    rows,
  };
  const snapshotSha256 = computeReportSnapshotSha256(envelope);

  const commonHeaders: Record<string, string> = {
    ...auth.context.rateLimitHeaders,
    "X-VoteTrace-Snapshot-SHA256": snapshotSha256,
    "X-VoteTrace-Checkpoint": latestCheckpoint,
    "Cache-Control": "no-store",
  };

  if (format === "csv") {
    const csv = rowsToCsv(columns, rows);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        ...commonHeaders,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="votetrace-${dataset}-${generatedAt.slice(0, 10)}.csv"`,
      },
    });
  }

  if (format === "jsonl") {
    const jsonl = rows.map((r) => JSON.stringify(r)).join("\n");
    return new NextResponse(jsonl, {
      status: 200,
      headers: {
        ...commonHeaders,
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Content-Disposition": `attachment; filename="votetrace-${dataset}-${generatedAt.slice(0, 10)}.jsonl"`,
      },
    });
  }

  return NextResponse.json(
    { data: envelope, snapshotSha256 },
    { status: 200, headers: commonHeaders }
  );
}
