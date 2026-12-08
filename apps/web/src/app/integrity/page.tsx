import { authRepo } from "@/lib/auth-repo";
import {
  canManageSecurityComplianceRole,
  securityIntegrityRepo,
} from "@/lib/security-integrity-repo";
import { IntegrityClient } from "@/components/integrity-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Cryptographic Integrity & Offline Bundle Verifier",
  description:
    "Verify VoteTrace Nigeria's SHA-256 hash chain, hourly RFC 6962 Merkle roots, FreeTSA RFC 3161 timestamps, and downloadable Evidence Act Section 84 bundles offline.",
  path: "/integrity",
  keywords: [
    "SHA-256 election evidence verifier Nigeria",
    "Evidence Act Section 84 digital election proof",
    "RFC 6962 Merkle root audit Nigeria",
  ],
});

export default async function IntegrityPage() {
  const [chainHealth, checkpoints, citizen] = await Promise.all([
    securityIntegrityRepo.verifyAuditChainStatus(),
    securityIntegrityRepo.listCheckpoints(25),
    authRepo.getCurrentCitizen(),
  ]);

  const canManage =
    citizen !== null && canManageSecurityComplianceRole(citizen.user.role);
  const legalHolds =
    canManage && citizen
      ? await securityIntegrityRepo.listLegalHolds(citizen.user.role, true)
      : [];

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 lg:px-12">
      <div className="space-y-6">
        <TranslatedPageHeader
          eyebrowKey="navIntegrity"
          titleKey="integrityHeading"
          descriptionKey="integritySubheading"
        />

        <IntegrityClient
          chainHealth={chainHealth}
          initialCheckpoints={checkpoints}
          canManageGovernance={canManage}
          reviewerRole={citizen?.user.role ?? null}
          initialLegalHolds={legalHolds}
        />
      </div>
    </div>
  );
}
