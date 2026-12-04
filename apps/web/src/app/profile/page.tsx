import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { ProfileClient } from "@/components/profile-client";

export const metadata = {
  title: "Citizen Reporter Profile | VoteTrace Nigeria",
};

export default async function ProfilePage() {
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    redirect("/login");
  }

  const submissions = await authRepo.getMySubmissions();
  const states = electoralRepo.getStates();
  const lgas = electoralRepo.getLocalGovernments();
  const wards = electoralRepo.getWards();
  const pollingUnits = electoralRepo.getPollingUnits();

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-12">
      <div className="mb-8 border-b border-vt-slate pb-6">
        <span className="vt-mono-label text-vt-green">
          PHASE 2 · VERIFIED CITIZEN PROFILE & SAVED LOCATION
        </span>
        <h1 className="mt-2 font-display text-[48px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[64px]">
          REPORTER PROFILE
        </h1>
      </div>

      <ProfileClient
        citizen={citizen}
        authMode={authRepo.getMode()}
        submissions={submissions}
        states={states}
        lgas={lgas}
        wards={wards}
        pollingUnits={pollingUnits}
      />
    </div>
  );
}
