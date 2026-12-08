import { authRepo } from "@/lib/auth-repo";
import { superAdminRepo } from "@/lib/super-admin-repo";
import { StaffInviteClient } from "@/components/staff-invite-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Accept Governance Team Invitation",
  robots: { index: false, follow: false },
};

export default async function StaffInvitePage(props: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await props.params;
  const [citizen, preview] = await Promise.all([
    authRepo.getCurrentCitizen(),
    superAdminRepo.previewStaffInvitation(token),
  ]);

  return (
    <div className="mx-auto max-w-[680px] px-4 py-14 sm:px-6">
      <StaffInviteClient
        token={token}
        preview={preview}
        signedInEmail={citizen?.user.email ?? null}
      />
    </div>
  );
}
