import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { OnboardingClient } from "@/components/onboarding-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";

export const metadata = {
  title: "Select Default Polling Unit",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    redirect("/login");
  }

  const states = await electoralRepo.getStatesLive();

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 lg:px-12">
      <div className="mx-auto max-w-4xl">
        <TranslatedPageHeader
          eyebrowKey="onboardingEyebrow"
          titleKey="onboardingTitle"
          descriptionKey="onboardingDesc"
        />

        <OnboardingClient
          displayName={citizen.profile.displayName}
          existingPuId={citizen.primaryPollingUnit?.pollingUnitId}
          states={states}
          lgas={[]}
          wards={[]}
          pollingUnits={[]}
        />
      </div>
    </div>
  );
}
