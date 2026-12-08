import Link from "next/link";
import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { canAccessAdminControlRoom, governanceRepo } from "@/lib/governance-repo";
import { securityIntegrityRepo } from "@/lib/security-integrity-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";
import { AdminControlRoomClient } from "@/components/admin-control-room-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Super-Admin Governance Control Room",
  robots: { index: false, follow: false },
};

export default async function AdminControlRoomPage() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    redirect("/login");
  }

  if (!canAccessAdminControlRoom(citizen.user.role)) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-16 sm:px-6">
        <section className="rounded-feature border border-vt-orange bg-vt-canvas p-8 text-center">
          <span className="vt-mono-label text-vt-orange">
            RESTRICTED GOVERNANCE (403)
          </span>
          <h1 className="mt-3 font-display text-4xl uppercase text-vt-white">
            ADMIN OR AUDITOR ROLE REQUIRED
          </h1>
          <p className="mt-3 font-sans text-sm text-vt-muted">
            The Super-Admin Governance Control Room is restricted to authorized
            VoteTrace Administrators and Auditors. Your current role is{" "}
            <strong>{citizen.user.role}</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard" className="vt-btn-primary">
              PUBLIC DASHBOARD
            </Link>
            <Link href="/partners" className="vt-btn-outline">
              OBSERVERS &amp; PARTNERS PORTAL
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const [
    pulse,
    reviewerApps,
    partnerOrgs,
    apiKeys,
    auditEvents,
    parties,
    onboardingAnalytics,
    usersDirectory,
    supportTickets,
    emailLogs,
    announcements,
    platformSettings,
    governanceApprovals,
    legalHolds,
    anomalies,
  ] = await Promise.all([
    governanceRepo.getAdminPulse(citizen.user.role),
    governanceRepo.listReviewerApplications(citizen.user.role),
    governanceRepo.adminListPartnerOrgs(citizen.user.role),
    governanceRepo.adminListAllApiKeys(citizen.user.role),
    governanceRepo.listGovernanceAuditEvents(citizen.user.role, 60),
    electoralRepo.getPoliticalPartiesLive(),
    superAdminRepo.getOnboardingAnalytics(citizen.user.role),
    superAdminRepo.listUsersDirectory(citizen.user.role, undefined, 80),
    superAdminRepo.listSupportTickets(citizen.user.role),
    superAdminRepo.listEmailDeliveryLogs(citizen.user.role),
    superAdminRepo.adminListAnnouncements(citizen.user.role),
    superAdminRepo.getPlatformSettings(),
    superAdminRepo.listGovernanceApprovals(citizen.user.role),
    securityIntegrityRepo.listLegalHolds(citizen.user.role, true),
    superAdminRepo.detectSubmissionAnomalies(citizen.user.role),
  ]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12">
      <div className="space-y-6">
        <TranslatedPageHeader
          eyebrowKey="adminEyebrow"
          titleKey="adminTitle"
          descriptionKey="adminDesc"
        />

        <AdminControlRoomClient
          actorRole={citizen.user.role}
          initialPulse={pulse}
          initialReviewerApps={reviewerApps}
          initialPartnerOrgs={partnerOrgs}
          initialApiKeys={apiKeys}
          initialAuditEvents={auditEvents}
          initialOnboardingAnalytics={onboardingAnalytics}
          initialUsersDirectory={usersDirectory}
          initialSupportTickets={supportTickets}
          initialEmailLogs={emailLogs}
          initialAnnouncements={announcements}
          initialPlatformSettings={platformSettings}
          initialGovernanceApprovals={governanceApprovals}
          initialLegalHolds={legalHolds}
          initialAnomalies={anomalies}
          parties={parties.map((p) => ({
            id: p.id,
            acronym: p.acronym,
            name: p.name,
          }))}
        />
      </div>
    </div>
  );
}
