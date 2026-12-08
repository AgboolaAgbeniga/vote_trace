import Link from "next/link";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";
import { VerifiableReportClient } from "@/components/verifiable-report-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Verifiable Election Observation Briefing",
  robots: { index: false, follow: false },
};

export default async function VerifiableReportPage(props: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { code } = await props.params;
  const { token } = await props.searchParams;
  const citizen = await authRepo.getCurrentCitizen();

  let report = null;
  let forbidden = false;

  try {
    report = await governanceRepo.getVerifiableReport({
      reportCode: code,
      shareToken: token ?? null,
      viewerUserId: citizen?.user.id ?? null,
      viewerRole: citizen?.user.role ?? null,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_REPORT") {
      forbidden = true;
    }
  }

  if (forbidden) {
    return (
      <div className="mx-auto max-w-[820px] px-4 py-16 sm:px-6">
        <section className="rounded-feature border border-vt-orange bg-vt-canvas p-8 text-center">
          <span className="vt-mono-label text-vt-orange">
            RESTRICTED OBSERVATION BRIEFING (403)
          </span>
          <h1 className="mt-3 font-display text-3xl uppercase text-vt-white">
            ACCREDITED ACCESS OR SHARE TOKEN REQUIRED
          </h1>
          <p className="mt-3 font-sans text-sm text-vt-muted">
            Briefing <strong>{code}</strong> is restricted to its authoring
            organization or recipients holding its signed share link.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className="vt-btn-primary">
              SIGN IN
            </Link>
            <Link href="/dashboard" className="vt-btn-outline">
              PUBLIC DASHBOARD
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="mx-auto max-w-[820px] px-4 py-16 sm:px-6">
        <section className="rounded-feature border border-vt-frame bg-vt-canvas p-8 text-center">
          <span className="vt-mono-label text-vt-secondary">404 NOT FOUND</span>
          <h1 className="mt-3 font-display text-3xl uppercase text-vt-white">
            OBSERVATION BRIEFING NOT FOUND
          </h1>
          <p className="mt-3 font-sans text-sm text-vt-muted">
            No active verifiable briefing matches code <strong>{code}</strong>.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/partners" className="vt-btn-primary">
              OBSERVERS &amp; PARTNERS PORTAL
            </Link>
            <Link href="/dashboard" className="vt-btn-outline">
              PUBLIC DASHBOARD
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:px-10">
      <VerifiableReportClient report={report} />
    </div>
  );
}
