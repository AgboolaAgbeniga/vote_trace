import type { Metadata } from "next";
import { authRepo } from "@/lib/auth-repo";
import { ContactFormClient } from "@/components/contact-form-client";
import { TranslatedPageHeader } from "@/components/translated-page-header";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Governance Support",
  description:
    "Contact VoteTrace Nigeria for citizen support, international observer accreditation inquiries, NDPA 2023 privacy requests, media questions, or legal-hold notices.",
};

export default async function ContactPage() {
  const citizen = await authRepo.getCurrentCitizen();
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-10 sm:px-6 lg:px-12">
      <div className="space-y-8">
        <TranslatedPageHeader
          eyebrowKey="contactEyebrow"
          titleKey="contactTitle"
          descriptionKey="contactDesc"
        />
        <ContactFormClient
          defaultEmail={citizen?.user.email ?? null}
          defaultName={citizen?.profile.displayName ?? null}
        />
      </div>
    </div>
  );
}
