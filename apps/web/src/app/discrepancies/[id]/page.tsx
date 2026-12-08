import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatSignedDelta } from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import {
  canInvestigateDiscrepancyRole,
  reconciliationRepo,
} from "@/lib/reconciliation-repo";
import { DiscrepancyStatusPanel } from "@/components/discrepancy-status-panel";
import { InecAttributionBanner } from "@/components/inec-attribution-banner";
import { TranslatedText } from "@/components/translated-label";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Download,
  ExternalLink,
  FileCheck2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await reconciliationRepo.getDiscrepancyByIdOrCode(id).catch(() => null);
  if (!item) {
    return {
      title: "Discrepancy Dossier",
      description:
        "Factual numerical reconciliation dossier comparing corroborated citizen Form EC8A records against official INEC publications.",
    };
  }
  const locationText = [
    item.stateName,
    item.lgaName,
    item.wardName,
    item.pollingUnitCode ? `PU ${item.pollingUnitCode}` : null,
  ]
    .filter(Boolean)
    .join(", ") || "Nigeria";
  const title = `${item.discrepancyCode} · ${item.comparisonLevel.replaceAll("_", " ")} Audit`;
  const description = `Factual comparison for ${locationText} (${item.electionTitle}). Status: ${item.humanReviewStatus.replaceAll("_", " ")}. Highlights numerical variances for human scrutiny without alleging fraud.`;
  return {
    title,
    description,
    alternates: { canonical: `/discrepancies/${encodeURIComponent(item.id)}` },
    openGraph: {
      title: `${title} | VoteTrace Nigeria`,
      description,
      url: `/discrepancies/${encodeURIComponent(item.id)}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | VoteTrace Nigeria`,
      description,
    },
  };
}

export default async function DiscrepancyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [item, citizen] = await Promise.all([
    reconciliationRepo.getDiscrepancyByIdOrCode(id),
    authRepo.getCurrentCitizen(),
  ]);

  if (!item) {
    notFound();
  }

  const canInvestigate =
    citizen !== null && canInvestigateDiscrepancyRole(citizen.user.role);

  const locationParts = [
    "NIGERIA",
    item.stateName,
    item.lgaName,
    item.wardName,
    item.pollingUnitCode ? `PU ${item.pollingUnitCode}` : null,
  ].filter(Boolean);

  const bundleHref = item.pollingUnitId
    ? `/api/v1/results/polling-unit/${encodeURIComponent(
        item.pollingUnitId
      )}?format=evidence_bundle&election_id=${encodeURIComponent(item.electionId)}`
    : null;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          href="/discrepancies"
          className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs uppercase tracking-[1.4px] text-vt-secondary hover:text-vt-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <TranslatedText k="discDossierBackBtn" />
        </Link>

        {/* Header */}
        <header className="rounded-feature border border-vt-frame bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="break-words font-mono text-xs uppercase tracking-[1.4px] text-vt-secondary">
              {locationParts.join(" / ")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-tile border border-[#F59E0B] bg-[#FEF3C7] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-[#92400E]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{item.humanReviewStatus.replaceAll("_", " ")}</span>
            </span>
          </div>

          <h1 className="mt-3 break-words font-display text-[32px] uppercase leading-[0.95] tracking-[1px] text-vt-white sm:text-[48px] lg:text-[54px]">
            {item.discrepancyCode}
          </h1>
          <p className="mt-2 font-sans text-base font-bold text-vt-white">
            {item.electionTitle}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-tile border border-vt-frame bg-vt-slate px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-white">
              TIER: {item.comparisonLevel.replaceAll("_", " ")}
            </span>
            {item.categories.map((cat) => (
              <span
                key={cat}
                className="rounded-tile border border-vt-orange/60 bg-vt-slate px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-orange"
              >
                {cat.replaceAll("_", " ")}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-vt-frame pt-5">
            {item.pollingUnitId && (
              <Link
                href={`/results/polling-unit/${encodeURIComponent(
                  item.pollingUnitId
                )}?election_id=${encodeURIComponent(item.electionId)}`}
                className="vt-btn-primary"
              >
                OPEN POLLING-UNIT DOSSIER
              </Link>
            )}
            {bundleHref && (
              <a
                href={bundleHref}
                className="inline-flex items-center gap-2 rounded-full border border-vt-white px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[1.4px] text-vt-white hover:border-vt-green hover:text-vt-green"
              >
                <Download className="h-4 w-4" />
                <TranslatedText k="discDossierDownloadBtn" />
              </a>
            )}
          </div>
        </header>

        <InecAttributionBanner
          datasetLabel="official published results and electoral geography"
          compact
        />

        {/* Neutral Factual Explanation */}
        <section className="rounded-feature border border-vt-green/60 bg-vt-canvas p-6">
          <span className="vt-mono-label text-vt-green">
            DETERMINISTIC FACTUAL SUMMARY (NON-AI, NEUTRAL RECORD)
          </span>
          <p className="mt-3 font-sans text-sm leading-relaxed text-vt-white">
            {item.factualSummary}
          </p>
          <p className="mt-3 font-mono text-[11px] text-vt-secondary">
            VoteTrace Nigeria reports purely numerical and documentary
            differences and never alleges fraud or declares election winners.
          </p>
        </section>

        {/* Party-by-Party Signed Delta Table */}
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <span className="vt-mono-label text-vt-white">
            PARTY-BY-PARTY NUMERICAL COMPARISON ({item.partyDifferences.length}{" "}
            DIFFERING {item.partyDifferences.length === 1 ? "PARTY" : "PARTIES"})
          </span>
          {item.partyDifferences.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-vt-muted">
              No party-level score differences were recorded for this entry.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-vt-frame text-vt-secondary">
                    <th className="py-2.5 pr-4">PARTY</th>
                    <th className="py-2.5 pr-4 text-right">
                      {item.comparisonLevel === "POLLING_UNIT"
                        ? "CITIZEN CORROBORATED"
                        : "SUM OF CHILD UNITS"}
                    </th>
                    <th className="py-2.5 pr-4 text-right">
                      OFFICIAL INEC PUBLISHED
                    </th>
                    <th className="py-2.5 text-right">SIGNED DELTA</th>
                  </tr>
                </thead>
                <tbody>
                  {item.partyDifferences.map((pd) => (
                    <tr
                      key={pd.partyId}
                      className="border-b border-vt-frame/50 text-vt-white tabular-nums"
                    >
                      <td className="py-2.5 pr-4 font-bold">{pd.acronym}</td>
                      <td className="py-2.5 pr-4 text-right">
                        {pd.citizenOrChildVotes ?? 0}
                      </td>
                      <td className="py-2.5 pr-4 text-right">
                        {pd.officialOrParentVotes ?? 0}
                      </td>
                      <td className="py-2.5 text-right font-bold text-vt-amber">
                        {formatSignedDelta(pd.delta)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {item.summaryDifferences.length > 0 && (
            <div className="mt-6 border-t border-vt-frame pt-5">
              <span className="vt-mono-label text-vt-secondary">
                SUMMARY TOTAL DIFFERENCES
              </span>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {item.summaryDifferences.map((sd) => (
                  <div
                    key={sd.field}
                    className="rounded-tile border border-vt-frame bg-vt-slate/40 p-3.5 font-mono text-xs tabular-nums"
                  >
                    <p className="text-vt-secondary">{sd.label.toUpperCase()}</p>
                    <p className="mt-1 text-vt-white">
                      Baseline: {sd.citizenOrChildValue ?? "N/A"} | Official:{" "}
                      {sd.officialOrParentValue ?? "N/A"} (
                      <strong className="text-vt-amber">
                        {formatSignedDelta(sd.delta)}
                      </strong>
                      )
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Provenance Card */}
        <section className="rounded-feature border border-vt-flag bg-vt-canvas p-6">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-vt-green" />
            <span className="vt-mono-label text-vt-hover">
              OFFICIAL SOURCE PROVENANCE & CRYPTOGRAPHIC DIGEST
            </span>
          </div>
          <dl className="mt-4 grid gap-3 font-mono text-xs sm:grid-cols-2">
            <div>
              <dt className="text-vt-secondary">DOCUMENT VERSION</dt>
              <dd className="text-vt-white tabular-nums">
                v{item.documentVersion ?? 1}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">DETECTED AT (UTC)</dt>
              <dd className="text-vt-white tabular-nums">
                {new Date(item.detectedAt).toISOString()}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-vt-secondary">DOCUMENT SHA-256</dt>
              <dd className="break-all text-vt-green tabular-nums">
                {item.documentSha256 ?? "Not recorded"}
              </dd>
            </div>
            {item.sourceDocumentUrl && (
              <div className="sm:col-span-2">
                <dt className="text-vt-secondary">SOURCE PUBLICATION URL</dt>
                <dd className="mt-1">
                  <a
                    href={item.sourceDocumentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 break-all text-vt-white underline hover:text-vt-green"
                  >
                    <span>{item.sourceDocumentUrl}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* Inline RBAC Investigation Panel (Authorized Reviewers/Auditors/Admins Only) */}
        {canInvestigate && citizen && (
          <DiscrepancyStatusPanel
            discrepancyCode={item.discrepancyCode}
            currentStatus={item.humanReviewStatus}
            reviewerRole={citizen.user.role}
          />
        )}

        {/* Append-Only Investigation Audit Timeline */}
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-vt-green" />
            <h2 className="vt-mono-label text-vt-green">
              INVESTIGATION AUDIT TIMELINE ({item.investigationHistory.length})
            </h2>
          </div>

          {item.investigationHistory.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-vt-muted">
              No human investigation updates have been appended yet. Initial
              status is {item.humanReviewStatus.replaceAll("_", " ")}.
            </p>
          ) : (
            <ol className="mt-4 space-y-3">
              {item.investigationHistory.map((entry, idx) => (
                <li
                  key={`${entry.timestamp}-${idx}`}
                  className="rounded-tile border border-vt-frame bg-vt-slate/40 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-bold uppercase text-vt-green">
                      {entry.actorRoleLabel}
                      {entry.actorIdHash ? ` (#${entry.actorIdHash})` : ""}
                    </span>
                    <span className="text-vt-secondary tabular-nums">
                      {new Date(entry.timestamp).toISOString()}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] uppercase text-vt-amber">
                    {entry.previousStatus.replaceAll("_", " ")} -&gt;{" "}
                    {entry.nextStatus.replaceAll("_", " ")}
                  </p>
                  <p className="mt-2 font-sans text-sm text-vt-white">
                    {entry.note}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
