import Link from "next/link";
import { notFound } from "next/navigation";
import { submissionRepo } from "@/lib/submission-repo";
import { StatusPill } from "@/components/status-pill";
import { ReceiptCopyActions } from "@/components/receipt-copy-actions";
import { AlertTriangle, FileCheck2, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Submission Receipt | VoteTrace Nigeria",
};

export default async function SubmissionReceiptPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const receipt = await submissionRepo.getSubmissionReceipt(slug);

  if (!receipt) {
    notFound();
  }

  const primaryHash = receipt.documents[0]?.sha256Hash ?? null;

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-12">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Receipt Masthead */}
        <div className="rounded-feature border border-vt-green bg-vt-canvas p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.6px] text-vt-green">
              <ShieldCheck className="h-4 w-4" />
              <span>OFFICIAL SUBMISSION RECEIPT</span>
            </span>
            <StatusPill
              variant={
                receipt.status === "CONFIRMED_RECEIVED"
                  ? "SUBMISSION_RECEIVED"
                  : "UNDER_VERIFICATION"
              }
              customLabel={receipt.status.replaceAll("_", " ")}
            />
          </div>

          <h1 className="mt-3 font-display text-[44px] uppercase leading-[0.95] tracking-[1px] text-vt-white sm:text-[60px] tabular-nums">
            {receipt.evidenceReferenceNo}
          </h1>

          <p className="mt-2 font-mono text-xs uppercase tracking-[1.4px] text-vt-hover">
            CITIZEN-REPORTED RECORD (DISTINCT FROM OFFICIAL INEC PUBLICATION)
          </p>

          <dl className="mt-6 grid gap-4 border-y border-vt-frame py-5 font-mono text-xs uppercase tracking-[1.3px] sm:grid-cols-2">
            <div>
              <dt className="text-vt-secondary">SUBMISSION ID</dt>
              <dd className="mt-1 truncate text-vt-white tabular-nums">
                {receipt.id}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">SERVER RECEIPT TIMESTAMP</dt>
              <dd className="mt-1 text-vt-white tabular-nums">
                {new Date(receipt.serverReceivedAt).toISOString()}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">ELECTION</dt>
              <dd className="mt-1 text-vt-white">{receipt.electionTitle}</dd>
            </div>
            <div>
              <dt className="text-vt-secondary">POLLING UNIT</dt>
              <dd className="mt-1 text-vt-green">
                PU {receipt.pollingUnitCode} · {receipt.pollingUnitName}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">REPORTING WORKFLOW</dt>
              <dd className="mt-1 text-vt-white">
                {receipt.method.replaceAll("_", " ")}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">LOCATION STATUS</dt>
              <dd className="mt-1 text-vt-white">
                {receipt.locationStatus.replaceAll("_", " ")}
                {receipt.distanceToPuMeters !== null
                  ? ` (${receipt.distanceToPuMeters}M)`
                  : ""}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <ReceiptCopyActions
              referenceNo={receipt.evidenceReferenceNo}
              shareSlug={receipt.publicShareSlug}
              primaryHash={primaryHash}
            />
          </div>
        </div>

        {/* Manual Party Votes & Totals */}
        {receipt.manualTally && (
          <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
            <span className="vt-mono-label text-vt-green">
              CITIZEN-ENTERED FIGURES (PRESERVED INDEPENDENTLY OF AI)
            </span>

            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              {[
                { k: "ACCREDITED VOTERS", v: receipt.manualTally.accreditedVoters },
                { k: "TOTAL VALID VOTES", v: receipt.manualTally.totalValidVotes },
                { k: "REJECTED BALLOTS", v: receipt.manualTally.rejectedVotes },
                { k: "TOTAL VOTES CAST", v: receipt.manualTally.totalVotesCast },
              ].map((m) => (
                <div
                  key={m.k}
                  className="rounded-tile border border-vt-frame bg-vt-slate/50 p-4 font-mono tabular-nums"
                >
                  <span className="block text-[10px] uppercase tracking-[1.3px] text-vt-secondary">
                    {m.k}
                  </span>
                  <span className="mt-1 block text-2xl font-bold text-vt-white">
                    {(m.v ?? 0).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
              {receipt.manualTally.partyVotes.map((pv) => (
                <div
                  key={pv.partyId}
                  className="flex items-center justify-between rounded-ledger border border-vt-frame bg-vt-canvas px-4 py-3 font-mono text-sm tabular-nums"
                >
                  <span className="font-bold text-vt-white">{pv.acronym}</span>
                  <span className="font-bold text-vt-green">
                    {pv.votes.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {receipt.validationWarnings.length > 0 && (
              <div className="mt-5 rounded-ledger border border-vt-amber bg-vt-amber/10 p-4">
                <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-amber">
                  <AlertTriangle className="h-4 w-4" />
                  <span>
                    RECORDED SHEET WARNINGS (CONFIRMED VERBATIM BY REPORTER)
                  </span>
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 font-sans text-xs text-vt-white">
                  {receipt.validationWarnings.map((w, i) => (
                    <li key={i}>{w.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Sealed Documents & SHA-256 Hashes */}
        {receipt.documents.length > 0 && (
          <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
            <span className="vt-mono-label text-vt-green">
              SEALED EVIDENCE ARTIFACTS ({receipt.documents.length})
            </span>
            <ul className="mt-4 space-y-3">
              {receipt.documents.map((doc) => (
                <li
                  key={doc.id}
                  className="rounded-tile border border-vt-frame bg-vt-slate/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-sans text-sm font-bold text-vt-white">
                      <FileCheck2 className="h-4 w-4 text-vt-green" />
                      <span>{doc.fileName}</span>
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary tabular-nums">
                      {(doc.fileSizeBytes / 1024).toFixed(0)} KB · {doc.mimeType}
                    </span>
                  </div>
                  <p className="mt-2 break-all rounded-ledger bg-vt-canvas px-3 py-2 font-mono text-xs text-vt-green tabular-nums">
                    SHA-256: {doc.sha256Hash}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-3 pt-2">
          <Link href="/submit" className="vt-btn-primary">
            SUBMIT ANOTHER RESULT
          </Link>
          <Link href="/profile" className="vt-btn-secondary">
            RETURN TO MY PROFILE
          </Link>
        </div>
      </div>
    </div>
  );
}
