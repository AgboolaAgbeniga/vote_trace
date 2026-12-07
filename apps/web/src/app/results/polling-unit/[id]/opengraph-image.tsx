import { resultsRepo } from "@/lib/results-repo";
import { OG_SIZE, renderDynamicOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 300;

export default async function PollingUnitOgImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await resultsRepo.getPollingUnitDetail(id).catch(() => null);

  if (!detail) {
    return renderDynamicOgCard({
      kicker: "POLLING-UNIT EVIDENCE DOSSIER",
      title: "Nigerian Polling-Unit Evidence Record",
      subtitle: "Citizen Form EC8A tallies displayed separately from official INEC publications.",
      badgeText: "176,846 PUS",
      metaLeftLabel: "REGISTER",
      metaLeftValue: "Official INEC Delimitation",
      metaRightLabel: "EVIDENCE INTEGRITY",
      metaRightValue: "SHA-256 · Section 84 Bundle",
    });
  }

  const pu = detail.pollingUnit;
  const puState = detail.consensus?.puState ?? "NO_SUBMISSIONS";
  const stateLabel = puState.replaceAll("_", " ");
  const badgeColor =
    puState === "CORROBORATED_EVIDENCE"
      ? "#008751"
      : puState === "CONFLICTING_SUBMISSIONS"
      ? "#C2410C"
      : "#B45309";

  return renderDynamicOgCard({
    kicker: `POLLING-UNIT DOSSIER · ${pu.puCode}`,
    title: pu.name.slice(0, 74),
    subtitle: `${pu.wardName} Ward, ${pu.lgaName} LGA, ${pu.stateName} State`,
    badgeText: stateLabel,
    badgeColor,
    metaLeftLabel: "CITIZEN SUBMISSIONS",
    metaLeftValue: `${detail.submissions.length} Documented Record${detail.submissions.length === 1 ? "" : "s"}`,
    metaRightLabel: "OFFICIAL INEC RECORD",
    metaRightValue: detail.officialInecRecord ? "Published INEC Sheet Linked" : "Awaiting Official INEC Sheet",
  });
}
