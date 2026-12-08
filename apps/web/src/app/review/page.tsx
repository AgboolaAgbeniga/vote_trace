import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { authRepo } from "@/lib/auth-repo";
import { canAdjudicateRole, canClaimTaskType } from "@/lib/verification-repo";
import { ReviewPortalClient } from "@/components/review-portal-client";

export const metadata = {
  title: "Independent Review Portal",
  robots: { index: false, follow: false },
};

export default async function ReviewPortalPage() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    redirect("/login");
  }

  const canTranscribe = canClaimTaskType(citizen.user.role, "TRANSCRIBE");
  const canAdjudicate = canAdjudicateRole(citizen.user.role);

  if (!canTranscribe && !canAdjudicate) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-16 lg:px-12">
        <div className="mx-auto max-w-2xl rounded-feature border border-vt-white bg-vt-canvas p-8">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[1.5px] text-vt-amber">
            <ShieldAlert className="h-4 w-4" />
            <span>403 · REVIEWER ACCESS REQUIRED</span>
          </div>
          <h1 className="mt-3 font-display text-4xl uppercase tracking-[1px] text-vt-white">
            INDEPENDENT REVIEW PORTAL
          </h1>
          <p className="mt-3 font-sans text-sm leading-relaxed text-vt-muted">
            Your current account role is{" "}
            <strong className="font-mono text-vt-white">{citizen.user.role}</strong>.
            Only accounts granted{" "}
            <strong className="font-mono text-vt-green">INDEPENDENT_REVIEWER</strong>,{" "}
            <strong className="font-mono text-vt-green">AUDITOR</strong>, or{" "}
            <strong className="font-mono text-vt-green">ADMIN</strong> can transcribe
            or adjudicate citizen evidence.
          </p>
          <p className="mt-3 font-mono text-xs text-vt-secondary">
            Administrators can grant reviewer access via: pnpm.cmd db:grant-role &lt;email&gt; INDEPENDENT_REVIEWER
          </p>
          <div className="mt-6">
            <Link
              href="/profile"
              className="inline-flex items-center rounded-full border border-vt-white px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-white hover:border-vt-green hover:text-vt-green"
            >
              RETURN TO PROFILE
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 lg:px-12">
      <div className="mb-8 border-b border-vt-slate pb-6">
        <span className="vt-mono-label text-vt-green">
          PHASE 4 · INDEPENDENT VERIFICATION &amp; DOUBLE-ENTRY REVIEW
        </span>
        <h1 className="mt-2 font-display text-[34px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[50px] lg:text-[60px]">
          INDEPENDENT REVIEW PORTAL
        </h1>
        <p className="mt-2 max-w-3xl font-sans text-sm leading-relaxed text-vt-muted">
          Verify polling-unit result sheets through blind double-entry transcription
          and neutral adjudication. Reviewers are automatically blocked from
          transcribing or reviewing their own submissions.
        </p>
      </div>

      <ReviewPortalClient
        reviewerRole={citizen.user.role}
        canTranscribe={canTranscribe}
        canAdjudicate={canAdjudicate}
      />
    </div>
  );
}
