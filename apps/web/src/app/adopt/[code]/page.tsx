import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { electoralRepo } from "@/lib/electoral-repo";
import { AdoptedPuBadgeCard } from "@/components/adopted-pu-badge-card";
import { JsonLd } from "@/components/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  WHATSAPP_CHANNEL_URL,
} from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const decoded = decodeURIComponent(code);
  const pu = await electoralRepo
    .getPollingUnitByIdOrCodeLive(decoded)
    .catch(() => undefined);

  if (!pu) {
    return buildPageMetadata({
      title: "Adopt Your Polling Unit for 2027",
      description:
        "Find and adopt your exact Nigerian polling unit out of 176,846 units nationwide ahead of January 16 and February 6, 2027.",
      path: `/adopt/${encodeURIComponent(decoded)}`,
    });
  }

  return buildPageMetadata({
    title: `I Adopted Polling Unit ${pu.puCode} (${pu.stateName}) for 2027`,
    description: `A Nigerian citizen just adopted ${pu.name} (${pu.wardName} Ward, ${pu.lgaName} LGA, ${pu.stateName}) ahead of Nigeria's 2027 General Elections. Find and adopt your polling unit in 2 minutes.`,
    path: `/adopt/${encodeURIComponent(pu.puCode)}`,
    ogImage: `/adopt/${encodeURIComponent(pu.puCode)}/opengraph-image`,
    ogAlt: `VoteTrace Nigeria 2027 Citizen Pledge Badge for Polling Unit ${pu.puCode}`,
    keywords: [
      `PU ${pu.puCode} Nigeria 2027`,
      `${pu.lgaName} ${pu.stateName} polling units`,
      `${pu.name} polling unit`,
      "Adopt Your Polling Unit Nigeria 2027",
    ],
  });
}

export default async function AdoptedPollingUnitSharePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decoded = decodeURIComponent(code);
  const pu = await electoralRepo
    .getPollingUnitByIdOrCodeLive(decoded)
    .catch(() => undefined);

  if (!pu) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Polling Units", path: "/polling-units" },
          { name: `PU ${pu.puCode}`, path: `/adopt/${encodeURIComponent(pu.puCode)}` },
        ])}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[1.3px] text-vt-secondary"
      >
        <Link href="/" className="hover:text-vt-green">
          Home
        </Link>
        <span>/</span>
        <Link href="/polling-units" className="hover:text-vt-green">
          Polling Units
        </Link>
        <span>/</span>
        <span className="font-bold text-vt-white">Adopted PU {pu.puCode}</span>
      </nav>

      <div className="space-y-8">
        <header className="space-y-2 border-b border-vt-frame pb-5">
          <span className="vt-mono-label text-vt-green">
            NIGERIA 2027 CITIZEN VERIFICATION PLEDGE
          </span>
          <h1 className="font-display text-3xl tracking-wide text-vt-white sm:text-5xl">
            POLLING UNIT {pu.puCode} IS ADOPTED FOR 2027
          </h1>
          <p className="max-w-2xl font-sans text-base leading-relaxed text-vt-muted">
            Citizens at <strong>{pu.name}</strong> ({pu.wardName} Ward, {pu.lgaName} LGA,{" "}
            {pu.stateName}) are preparing to document posted Form EC8A sheets openly on
            January 16 and February 6, 2027. No personal names or contact details are ever shown
            on public badges.
          </p>
        </header>

        <AdoptedPuBadgeCard pollingUnit={pu} isPublicLanding />

        <section className="rounded-feature border border-vt-frame bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-vt-green">
                <ShieldCheck className="h-5 w-5" />
                <span className="vt-mono-label text-vt-green">YOUR TURN IN 2 MINUTES</span>
              </div>
              <h2 className="mt-1.5 font-sans text-2xl font-bold text-vt-white">
                Adopt Your Own Polling Unit Before Election Day
              </h2>
              <p className="mt-1.5 font-sans text-sm leading-relaxed text-vt-muted">
                Every verified unit strengthens Nigeria&apos;s public audit record across all
                176,846 polling units. Works in English, Hausa, Yoruba, Igbo, and Pidgin.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/polling-units"
                className="vt-btn-primary inline-flex items-center gap-2"
              >
                <MapPin className="h-4 w-4" />
                <span>Find &amp; Adopt Your Polling Unit</span>
              </Link>
              <Link
                href={`/onboarding?pu=${encodeURIComponent(pu.id)}&code=${encodeURIComponent(pu.puCode)}`}
                className="vt-btn-secondary inline-flex items-center gap-2"
              >
                <span>Adopt PU {pu.puCode} Too</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="vt-btn-outline inline-flex items-center gap-2"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Join 2027 WhatsApp Channel</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
