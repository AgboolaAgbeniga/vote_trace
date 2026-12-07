import { submissionRepo } from "@/lib/submission-repo";
import { OG_SIZE, renderDynamicOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 300;

export default async function SubmissionOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const receipt = await submissionRepo.getSubmissionReceipt(slug).catch(() => null);

  if (!receipt) {
    return renderDynamicOgCard({
      kicker: "VERIFIABLE EVIDENCE RECEIPT",
      title: "Citizen Form EC8A Submission Receipt",
      subtitle: "Cryptographically sealed polling-unit result record on VoteTrace Nigeria.",
      badgeText: "SHA-256 SEALED",
      metaLeftLabel: "PLATFORM",
      metaLeftValue: "VoteTrace Nigeria (2027)",
      metaRightLabel: "PRIVACY GUARANTEE",
      metaRightValue: "Zero Reporter PII Exposed",
    });
  }

  const firstHash = receipt.documents?.[0]?.sha256Hash;
  return renderDynamicOgCard({
    kicker: `SUBMISSION RECEIPT · ${receipt.evidenceReferenceNo}`,
    title: `PU ${receipt.pollingUnitCode} · ${receipt.pollingUnitName}`.slice(0, 74),
    subtitle: `${receipt.electionTitle} · Documented Citizen Form EC8A Evidence`,
    badgeText: receipt.status.replaceAll("_", " "),
    badgeColor: receipt.status === "VERIFIED" ? "#008751" : "#0B6E45",
    metaLeftLabel: "REPORTING MODE",
    metaLeftValue: receipt.method.replaceAll("_", " "),
    metaRightLabel: "CRYPTOGRAPHIC FINGERPRINT",
    metaRightValue: firstHash ? `SHA-256 ${firstHash.slice(0, 16)}...` : "Sealed Tally Record",
  });
}
