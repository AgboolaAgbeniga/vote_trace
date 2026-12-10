import { redirect } from "next/navigation";
import { authRepo } from "@/lib/auth-repo";
import { electoralRepo } from "@/lib/electoral-repo";
import { ProfileClient } from "@/components/profile-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";

export const metadata = {
  title: "Citizen Reporter Profile",
  robots: { index: false, follow: false },
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ adopted?: string }>;
}) {
  const sp = await searchParams;
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    redirect("/login");
  }

  const [submissions, states] = await Promise.all([
    authRepo.getMySubmissions(),
    electoralRepo.getStatesLive(),
  ]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 lg:px-12">
      <TranslatedPageHeader
        eyebrowKey="profileEyebrow"
        titleKey="profileTitle"
        descriptionKey="profileDesc"
      />

      <ProfileClient
        citizen={citizen}
        authMode={authRepo.getMode()}
        justAdopted={sp.adopted === "1"}
        submissions={submissions}
        states={states}
        lgas={[]}
        wards={[]}
        pollingUnits={[]}
      />
    </div>
  );
}
