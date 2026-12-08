import Link from "next/link";
import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { canAccessCommandCentreRole, opsRepo } from "@/lib/ops-repo";
import { OpsCommandClient } from "@/components/ops-command-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Election-Day Command Centre",
  robots: { index: false, follow: false },
};

export default async function OpsCommandPage() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    redirect("/login");
  }

  if (!canAccessCommandCentreRole(citizen.user.role)) {
    return (
      <div className="mx-auto max-w-[960px] px-4 sm:px-6 py-16">
        <section className="rounded-feature border border-vt-orange bg-vt-canvas p-8 text-center">
          <span className="vt-mono-label text-vt-orange">
            RESTRICTED OPERATIONS (403)
          </span>
          <h1 className="mt-3 font-display text-4xl uppercase text-vt-white">
            AUDITOR OR ADMIN ROLE REQUIRED
          </h1>
          <p className="mt-3 font-sans text-sm text-vt-muted">
            The Election-Day Operational Command Centre is restricted to
            authorized VoteTrace Auditors and Administrators. Your current role
            is <strong>{citizen.user.role}</strong>.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/dashboard" className="vt-btn-primary">
              PUBLIC DASHBOARD
            </Link>
            <Link href="/integrity" className="vt-btn-outline">
              PUBLIC INTEGRITY CENTER
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const telemetry = await opsRepo.getCommandCentreTelemetry(citizen.user.role);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 lg:px-12">
      <div className="space-y-6">
        <header className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
          <span className="vt-mono-label text-vt-green">
            PHASE 9 | ELECTION-DAY OPERATIONAL COMMAND CENTRE
          </span>
          <h1 className="mt-3 font-display text-[32px] uppercase leading-[0.95] tracking-[1px] text-vt-white sm:text-[48px] lg:text-[58px]">
            LIVE OPERATIONS TELEMETRY
          </h1>
          <p className="mt-3 max-w-3xl font-sans text-sm leading-relaxed text-vt-muted">
            Real-time O(1) monitoring of upload throughput, transcription and
            Priority-1 adjudication queues, derivative recovery, escalated
            discrepancies, legal holds, and cryptographic audit-chain health.
          </p>
        </header>

        <OpsCommandClient
          initialTelemetry={telemetry}
          actorRole={citizen.user.role}
        />
      </div>
    </div>
  );
}
