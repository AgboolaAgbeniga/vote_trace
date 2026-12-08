import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { OnboardingClient } from "@/components/onboarding-client";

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
        <div className="mb-8 border-b border-vt-slate pb-6">
          <span className="vt-mono-label text-vt-green">
            PHASE 2.3 · SAVED POLLING-UNIT ONBOARDING
          </span>
          <h1 className="mt-2 font-display text-[36px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[52px] lg:text-[64px]">
            YOUR POLLING-UNIT PROFILE
          </h1>
        </div>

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
