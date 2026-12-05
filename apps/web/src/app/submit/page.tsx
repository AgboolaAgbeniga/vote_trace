import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { SubmitWizardClient } from "@/components/submit-wizard-client";

export const metadata = {
  title: "Submit Polling-Unit Result | VoteTrace Nigeria",
};

export default async function SubmitPage() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    redirect("/login");
  }

  const states = electoralRepo.getStates();
  const lgas = electoralRepo.getLocalGovernments();
  const wards = electoralRepo.getWards();
  const pollingUnits = electoralRepo.getPollingUnits();
  const elections = electoralRepo.getElections();

  const partiesByElection = Object.fromEntries(
    elections.map((e) => [
      e.id,
      electoralRepo.getParticipatingPartiesForElection(e.id),
    ])
  );

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-12">
      <div className="mb-8 border-b border-vt-slate pb-6">
        <span className="vt-mono-label text-vt-green">
          PHASE 3 · CITIZEN RESULT REPORTING ENGINE
        </span>
        <h1 className="mt-2 font-display text-[48px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[64px]">
          REPORT POLLING-UNIT RESULT
        </h1>
        <p className="mt-2 max-w-3xl font-sans text-sm leading-relaxed text-vt-muted">
          Document the result publicly announced at your polling unit using
          Manual Entry, Photograph Upload, or Combined Reporting. Every
          confirmed submission receives an immutable receipt and cryptographic
          hash.
        </p>
      </div>

      <SubmitWizardClient
        primarySavedPu={citizen.primaryPollingUnit}
        states={states}
        lgas={lgas}
        wards={wards}
        pollingUnits={pollingUnits}
        elections={elections}
        partiesByElection={partiesByElection}
      />
    </div>
  );
}
