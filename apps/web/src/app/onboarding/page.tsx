import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { OnboardingClient } from "@/components/onboarding-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";

export const metadata = {
  title: "Select Default Polling Unit",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ pu?: string; code?: string }>;
}) {
  const sp = await searchParams;
  const requestedPu = sp.pu?.trim() || sp.code?.trim() || "";
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    const nextUrl = requestedPu
      ? `/onboarding?pu=${encodeURIComponent(requestedPu)}`
      : "/onboarding";
    redirect(`/login?next=${encodeURIComponent(nextUrl)}`);
  }

  const [states, preselectedPu] = await Promise.all([
    electoralRepo.getStatesLive(),
    requestedPu
      ? electoralRepo.getPollingUnitByIdOrCodeLive(requestedPu)
      : Promise.resolve(undefined),
  ]);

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
          existingPuId={
            preselectedPu?.id ?? citizen.primaryPollingUnit?.pollingUnitId
          }
          initialStateId={preselectedPu?.stateId}
          preselectedPu={preselectedPu ?? null}
          states={states}
          lgas={[]}
          wards={[]}
          pollingUnits={preselectedPu ? [preselectedPu] : []}
        />
      </div>
    </div>
  );
}
