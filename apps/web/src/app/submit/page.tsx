import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { SubmitWizardClient } from "@/components/submit-wizard-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";

export const metadata = {
  title: "Submit Polling-Unit Result",
  robots: { index: false, follow: false },
};

export default async function SubmitPage() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    redirect("/login");
  }

  const [states, elections] = await Promise.all([
    electoralRepo.getStatesLive(),
    electoralRepo.getElectionsLive(),
  ]);

  const partiesByElection =
    await electoralRepo.getParticipatingPartiesByElectionIdsLive(
      elections.map((e) => e.id)
    );

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 lg:px-12">
      <TranslatedPageHeader
        eyebrowKey="submitEyebrow"
        titleKey="submitTitle"
        descriptionKey="submitDesc"
      />

      <SubmitWizardClient
        primarySavedPu={citizen.primaryPollingUnit}
        states={states}
        lgas={[]}
        wards={[]}
        pollingUnits={[]}
        elections={elections}
        partiesByElection={partiesByElection}
      />
    </div>
  );
}
