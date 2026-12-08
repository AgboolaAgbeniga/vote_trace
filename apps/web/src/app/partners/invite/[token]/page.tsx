import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";
import { PartnerInviteClient } from "@/components/partner-invite-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Accept Partner Delegation Invitation",
  robots: { index: false, follow: false },
};

export default async function PartnerInvitePage(props: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await props.params;
  const [citizen, preview] = await Promise.all([
    authRepo.getCurrentCitizen(),
    governanceRepo.previewPartnerInvitation(token),
  ]);

  return (
    <div className="mx-auto max-w-[720px] px-4 py-14 sm:px-6">
      <PartnerInviteClient
        token={token}
        preview={preview}
        signedInEmail={citizen?.user.email ?? null}
        signedInRole={citizen?.user.role ?? null}
      />
    </div>
  );
}
