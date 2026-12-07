import { reconciliationRepo } from "@/lib/reconciliation-repo";
import { OG_SIZE, renderDynamicOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 300;

export default async function DiscrepancyOgImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await reconciliationRepo.getDiscrepancyByIdOrCode(id).catch(() => null);

  if (!item) {
    return renderDynamicOgCard({
      kicker: "COLLATION RECONCILIATION AUDIT",
      title: "Citizen vs Official INEC Discrepancy Dossier",
      subtitle: "Factual numerical audit between corroborated citizen evidence and published INEC records.",
      badgeText: "AUDIT RECORD",
      badgeColor: "#C2410C",
      metaLeftLabel: "COLLATION TIERS",
      metaLeftValue: "EC8A · EC8B · EC8C · EC8D · EC8E",
      metaRightLabel: "EDITORIAL STANDARD",
      metaRightValue: "Factual Deltas · Zero Allegations",
    });
  }

  const primaryCat = item.categories[0] ?? "NUMERICAL_VARIANCE";
  const locationText = [
    item.stateName,
    item.lgaName,
    item.wardName,
    item.pollingUnitCode ? `PU ${item.pollingUnitCode}` : null,
  ]
    .filter(Boolean)
    .join(" / ") || "Nigeria";

  return renderDynamicOgCard({
    kicker: `DISCREPANCY DOSSIER · ${item.discrepancyCode}`,
    title: `${primaryCat.replaceAll("_", " ")} (${item.comparisonLevel.replaceAll("_", " ")})`.slice(0, 72),
    subtitle: `${locationText} · ${item.electionTitle}`.slice(0, 120),
    badgeText: item.humanReviewStatus.replaceAll("_", " "),
    badgeColor: "#C2410C",
    metaLeftLabel: "RECONCILIATION LEVEL",
    metaLeftValue: item.comparisonLevel.replaceAll("_", " "),
    metaRightLabel: "REPORTED VARIANCE",
    metaRightValue: `${item.partyDifferences.length} Party Line(s) Audited`,
  });
}
