import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resultsRepo } from "@/lib/results-repo";
import { StatusPill } from "@/components/status-pill";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { TranslatedText } from "@/components/translated-label";
import { Download, FileCheck2, ShieldCheck } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const detail = await resultsRepo.getPollingUnitDetail(id).catch(() => null);
  if (!detail) {
    return {
      title: "Polling-Unit Evidence Dossier",
      description:
        "Citizen-submitted Form EC8A polling-unit evidence dossier and official INEC record comparison on VoteTrace Nigeria.",
    };
  }
  const pu = detail.pollingUnit;
  const title = `${pu.puCode} · ${pu.name} (${pu.stateName})`;
  const description = `Polling-unit evidence dossier for ${pu.name} (${pu.puCode}), ${pu.wardName} Ward, ${pu.lgaName} LGA, ${pu.stateName}. ${detail.submissions.length} citizen submission(s) documented separately from official INEC records.`;
  return {
    title,
    description,
    alternates: { canonical: `/results/polling-unit/${encodeURIComponent(pu.id)}` },
    openGraph: {
      title: `${title} | VoteTrace Nigeria`,
      description,
      url: `/results/polling-unit/${encodeURIComponent(pu.id)}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | VoteTrace Nigeria`,
      description,
    },
  };
}

export default async function PollingUnitDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ election_id?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const detail = await resultsRepo.getPollingUnitDetail(id, sp.election_id);

  if (!detail) {
    notFound();
  }

  const pu = detail.pollingUnit;
  const bundleHref = `/api/v1/results/polling-unit/${encodeURIComponent(
    pu.id
  )}?format=evidence_bundle${
    sp.election_id ? `&election_id=${encodeURIComponent(sp.election_id)}` : ""
  }`;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Breadcrumb + Header */}
        <div className="rounded-feature border border-vt-frame bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="break-words font-mono text-xs uppercase tracking-[1.4px] text-vt-secondary">
              NIGERIA / {pu.stateName} / {pu.lgaName} / {pu.wardName}
            </span>
            <StatusPill variant={detail.verificationState} />
          </div>

          <h1 className="mt-3 break-words font-display text-[34px] uppercase leading-[0.95] tracking-[1px] text-vt-white sm:text-[48px] lg:text-[56px]">
            PU {pu.puCode}
          </h1>
          <p className="mt-2 font-sans text-lg font-bold text-vt-white">
            {pu.name}
          </p>
          <p className="font-sans text-sm text-vt-muted">
            {pu.addressDescription}
          </p>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-vt-frame pt-5">
            <a
              href={bundleHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-vt-green px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[1.4px] text-white transition hover:bg-vt-rail"
            >
              <Download className="h-4 w-4 shrink-0" />
              <TranslatedText k="puDossierDownloadBtn" />
            </a>
            <Link
              href="/submit"
              className="inline-flex min-h-[44px] items-center rounded-full border-2 border-vt-white px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-white hover:border-vt-green hover:text-vt-green"
            >
              <TranslatedText k="puDossierSubmitBtn" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center rounded-full border border-vt-frame px-5 py-2.5 font-mono text-xs uppercase tracking-[1.4px] text-vt-secondary hover:border-vt-white hover:text-vt-white"
            >
              <TranslatedText k="puDossierBackBtn" />
            </Link>
          </div>
        </div>

        <InecAttributionBanner
          datasetLabel="polling-unit identification and official reference data"
          compact
        />

        {/* Citizen Consensus Clusters vs Official INEC Record */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-feature border border-vt-green/60 bg-vt-canvas p-6">
            <span className="vt-mono-label text-vt-green">
              <TranslatedText k="puDossierConsensusHeading" />
            </span>
            {detail.consensus && detail.consensus.clusters.length > 0 ? (
              <div className="mt-4 space-y-3">
                <p className="font-sans text-sm text-vt-white">
                  {detail.consensus.notes}
                </p>
                {detail.consensus.clusters.map((cluster) => (
                  <div
                    key={cluster.clusterId}
                    className="rounded-tile border border-vt-frame bg-vt-slate/40 p-4"
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-bold uppercase text-vt-green">
                        {cluster.clusterId}
                      </span>
                      <span className="text-vt-white tabular-nums">
                        {cluster.independentSourceCount} independent sources (
                        {cluster.submissionIds.length} total)
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-vt-secondary">
                      Merged duplicate images: {cluster.mergedDuplicateCount}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 font-sans text-sm text-vt-muted">
                No corroborated multi-citizen cluster yet. Confirmed submissions
                are listed chronologically below.
              </p>
            )}
          </section>

          <section className="rounded-feature border border-vt-flag bg-vt-canvas p-6">
            <span className="vt-mono-label text-vt-hover">
              OFFICIAL INEC PUBLISHED RECORD (SEPARATE FROM CITIZEN REPORTS)
            </span>
            {detail.officialInecRecord.available ? (
              <div className="mt-4 space-y-4">
                <dl className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div>
                    <dt className="text-vt-secondary">ACCREDITED</dt>
                    <dd className="text-vt-white tabular-nums">
                      {detail.officialInecRecord.accreditedVoters ?? "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-vt-secondary">VALID VOTES</dt>
                    <dd className="text-vt-white tabular-nums">
                      {detail.officialInecRecord.totalValidVotes ?? "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-vt-secondary">REJECTED</dt>
                    <dd className="text-vt-white tabular-nums">
                      {detail.officialInecRecord.rejectedVotes ?? "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-vt-secondary">TOTAL CAST</dt>
                    <dd className="text-vt-white tabular-nums">
                      {detail.officialInecRecord.totalVotesCast ?? "N/A"}
                    </dd>
                  </div>
                </dl>

                {detail.officialInecRecord.partyVotes.length > 0 && (
                  <div className="flex flex-wrap gap-2 border-t border-vt-frame pt-3">
                    {detail.officialInecRecord.partyVotes.map((pv) => (
                      <span
                        key={pv.partyId}
                        className="rounded border border-vt-flag bg-vt-slate/40 px-2.5 py-1 font-mono text-xs text-vt-white tabular-nums"
                      >
                        {pv.acronym}: <strong>{pv.votes}</strong>
                      </span>
                    ))}
                  </div>
                )}

                <p className="font-mono text-[11px] text-vt-secondary">
                  Version v{detail.officialInecRecord.documentVersion ?? 1}
                  {detail.officialInecRecord.sourceDocumentUrl ? (
                    <>
                      {" "}
                      |{" "}
                      <a
                        href={detail.officialInecRecord.sourceDocumentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-vt-green underline"
                      >
                        Official Source Document
                      </a>
                    </>
                  ) : null}
                </p>
              </div>
            ) : (
              <p className="mt-3 font-sans text-sm text-vt-muted">
                Awaiting Official INEC Publication for this polling unit. When
                official INEC results are ingested, they are reconciled
                deterministically without altering citizen records.
              </p>
            )}
          </section>
        </div>

        {/* Linked Discrepancy Reports */}
        {detail.discrepancies.length > 0 && (
          <section className="rounded-feature border border-vt-amber/70 bg-vt-canvas p-6">
            <span className="vt-mono-label text-vt-amber">
              RECONCILIATION DISCREPANCY REPORTS ({detail.discrepancies.length})
            </span>
            <div className="mt-4 space-y-3">
              {detail.discrepancies.map((d) => (
                <div
                  key={d.id}
                  className="rounded-tile border border-vt-frame bg-vt-slate/40 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <Link
                      href={`/discrepancies/${encodeURIComponent(d.discrepancyCode)}`}
                      className="font-bold text-vt-green hover:underline"
                    >
                      {d.discrepancyCode}
                    </Link>
                    <span className="text-vt-amber uppercase">
                      {d.discrepancyCategory.replaceAll("_", " ")} |{" "}
                      {d.humanReviewStatus.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-2 font-sans text-sm text-vt-white">
                    {d.factualSummary}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Confirmed Submissions Timeline */}
        <section className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              CONFIRMED CITIZEN SUBMISSIONS ({detail.submissions.length})
            </h2>
          </div>

          {detail.submissions.length === 0 ? (
            <p className="mt-4 font-sans text-sm text-vt-muted">
              No confirmed citizen submissions have been received for PU{" "}
              {pu.puCode} yet.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {detail.submissions.map((sub) => (
                <article
                  key={sub.id}
                  className="rounded-tile border border-vt-frame bg-vt-slate/30 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/submissions/${sub.publicShareSlug}`}
                      className="font-mono text-sm font-bold text-vt-green hover:underline"
                    >
                      {sub.evidenceReferenceNo}
                    </Link>
                    <span className="font-mono text-[11px] uppercase text-vt-secondary tabular-nums">
                      {sub.method.replaceAll("_", " ")} ·{" "}
                      {new Date(sub.serverReceivedAt).toISOString()}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-sm font-bold text-vt-white">
                    {sub.electionTitle}
                  </p>

                  {sub.partyVotes.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {sub.partyVotes.map((pv, i) => (
                        <span
                          key={i}
                          className="rounded border border-vt-frame bg-vt-canvas px-2.5 py-1 font-mono text-xs text-vt-white tabular-nums"
                        >
                          {pv.acronym}: <strong>{pv.votes}</strong>
                        </span>
                      ))}
                    </div>
                  )}

                  {sub.documents.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {sub.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-ledger bg-vt-canvas px-3 py-2 font-mono text-[11px]"
                        >
                          <span className="flex items-center gap-1.5 text-vt-white">
                            <FileCheck2 className="h-3.5 w-3.5 text-vt-green" />
                            <span>{doc.mimeType}</span>
                          </span>
                          <span className="truncate text-vt-green tabular-nums">
                            SHA-256: {doc.sha256Hash}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
