import { authRepo } from "@/lib/auth-repo";
import {
  canManageSecurityComplianceRole,
  securityIntegrityRepo,
} from "@/lib/security-integrity-repo";
import { IntegrityClient } from "@/components/integrity-client";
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
        <header className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
          <span className="vt-mono-label text-vt-green">
            PHASE 8 | CRYPTOGRAPHIC INTEGRITY, WORM RETENTION &amp; NDPA 2023
          </span>
          <h1 className="mt-3 font-display text-[32px] uppercase leading-[0.95] tracking-[1px] text-vt-white sm:text-[48px] lg:text-[58px]">
            INTEGRITY &amp; GOVERNANCE CENTER
          </h1>
          <p className="mt-3 max-w-3xl font-sans text-sm leading-relaxed text-vt-muted">
            Verify VoteTrace&apos;s append-only hash-chained audit ledger,
            inspect RFC 6962 Merkle checkpoints and RFC 3161 timestamps, or
            independently verify any downloaded Polling-Unit Evidence Package
            locally in your browser without trusting our servers.
          </p>
        </header>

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
