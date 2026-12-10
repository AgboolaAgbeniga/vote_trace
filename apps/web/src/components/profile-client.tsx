"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  AuthenticatedCitizen,
  HydratedPollingUnit,
  LocalGovernment,
  NigerianState,
  SubmissionHistoryItem,
  Ward,
} from "@votetrace/shared";
import { LogOut, MapPin, Settings, ShieldCheck } from "lucide-react";
import { NON_PARTISAN_ATTESTATION_TEXT } from "@votetrace/shared";
import { StatusPill } from "@/components/status-pill";
import { ReportingLocationSwitcher } from "@/components/reporting-location-switcher";
import { AdoptedPuBadgeCard } from "@/components/adopted-pu-badge-card";
import { useLocale } from "@/lib/locale-context";

interface ProfileClientProps {
  citizen: AuthenticatedCitizen;
  authMode: "SELF_HOSTED_SUPABASE" | "LOCAL_DEV_ADAPTER";
  justAdopted?: boolean;
  submissions: SubmissionHistoryItem[];
  states: NigerianState[];
  lgas: LocalGovernment[];
  wards: Ward[];
  pollingUnits: HydratedPollingUnit[];
}

export function ProfileClient({
  citizen,
  authMode,
  justAdopted = false,
  submissions,
  states,
  lgas,
  wards,
  pollingUnits,
}: ProfileClientProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [displayName, setDisplayName] = useState(citizen.profile.displayName);
  const [language, setLanguage] = useState(citizen.profile.preferredLanguage);
  const [phone, setPhone] = useState(citizen.user.phone ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);
  const [revOrg, setRevOrg] = useState("");
  const [revMotivation, setRevMotivation] = useState("");
  const [revAttested, setRevAttested] = useState(false);
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revMsg, setRevMsg] = useState<string | null>(null);
  const [revErr, setRevErr] = useState<string | null>(null);

  async function handleSubmitReviewerApp(e: React.FormEvent) {
    e.preventDefault();
    setRevSubmitting(true);
    setRevMsg(null);
    setRevErr(null);
    const res = await fetch("/api/v1/reviewer-applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationName: revOrg || null,
        languages: [language],
        motivation: revMotivation,
        nonPartisanAttestation: revAttested,
      }),
    });
    const json = await res.json();
    setRevSubmitting(false);
    if (!res.ok) {
      setRevErr(json.error ?? "Failed submitting reviewer application.");
      return;
    }
    setRevMsg(
      "Application submitted to the Super-Admin Reviewer Queue. You will receive INDEPENDENT_REVIEWER access upon approval."
    );
    setRevMotivation("");
    setRevAttested(false);
  }

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSavedMsg(null);
    const res = await fetch("/api/v1/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName,
        preferredLanguage: language,
        phone,
      }),
    });
    setSavingProfile(false);
    if (res.ok) {
      setProfileSavedMsg("Profile settings updated.");
      router.refresh();
    }
  }

  async function handleLogout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const primarySaved = citizen.primaryPollingUnit;

  return (
    <div className="space-y-10">
      {/* Top Citizen Identity & Status Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:col-span-7 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <StatusPill
              variant="CORROBORATED_EVIDENCE"
              customLabel={citizen.profile.reporterVerificationStatus.replaceAll(
                "_",
                " "
              )}
            />
            <span className="font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary">
              PROVIDER: {citizen.user.authProvider} ({authMode})
            </span>
          </div>

          <h2 className="mt-4 font-sans text-3xl font-bold text-vt-white">
            {citizen.profile.displayName}
          </h2>

          <dl className="mt-5 grid gap-3 border-t border-vt-frame pt-4 font-mono text-xs uppercase tracking-[1.3px] sm:grid-cols-2">
            <div>
              <dt className="text-vt-secondary">ACCOUNT ID</dt>
              <dd className="mt-0.5 truncate text-vt-white tabular-nums">
                {citizen.user.id}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">JOINED</dt>
              <dd className="mt-0.5 text-vt-white tabular-nums">
                {new Date(citizen.user.createdAt).toISOString().slice(0, 10)}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">EMAIL</dt>
              <dd className="mt-0.5 text-vt-white">
                {citizen.user.email ?? "NOT SET"}{" "}
                {citizen.user.emailVerifiedAt ? "(VERIFIED)" : "(UNVERIFIED)"}
              </dd>
            </div>
            <div>
              <dt className="text-vt-secondary">PHONE</dt>
              <dd className="mt-0.5 text-vt-white tabular-nums">
                {citizen.user.phone ?? "NOT SET"}{" "}
                {citizen.user.phoneVerifiedAt ? "(VERIFIED)" : ""}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            {!citizen.user.emailVerifiedAt && !citizen.user.phoneVerifiedAt && (
              <Link href="/verify?dev_otp=123456" className="vt-btn-outline">
                VERIFY CONTACT CODE
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="vt-btn-secondary gap-2 font-mono text-xs font-bold uppercase tracking-[1.4px]"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.profileSignOutBtn}</span>
            </button>
          </div>
        </div>

        {/* Saved Default Polling Unit Card */}
        <div className="rounded-feature bg-vt-flag p-5 text-white sm:p-6 lg:col-span-5 lg:p-8">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-emerald-100">
              {t.profileSavedPuLabel}
            </span>
            <ShieldCheck className="h-5 w-5 text-emerald-100" />
          </div>

          {primarySaved ? (
            <div className="mt-3">
              <span className="inline-block rounded-ledger bg-white px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-[1.5px] text-[#111827] tabular-nums">
                PU {primarySaved.pollingUnit.puCode}
              </span>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[1.4px] text-emerald-100">
                {primarySaved.pollingUnit.stateName} →{" "}
                {primarySaved.pollingUnit.lgaName} →{" "}
                {primarySaved.pollingUnit.wardName}
              </p>
              <h3 className="mt-1 font-sans text-2xl font-bold leading-snug text-white">
                {primarySaved.pollingUnit.name}
              </h3>
              <p className="mt-2 flex items-start gap-1.5 font-sans text-xs text-white/95">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-100" />
                <span>{primarySaved.pollingUnit.addressDescription}</span>
              </p>

              <Link
                href="/onboarding"
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-feature bg-white px-5 py-2 font-mono text-xs font-bold uppercase tracking-[1.5px] text-[#111827] transition-colors hover:bg-emerald-50"
              >
                {t.profileChangePuBtn}
              </Link>
            </div>
          ) : (
            <div className="mt-4">
              <p className="font-sans text-base font-medium text-white">
                {t.locOption1Empty}
              </p>
              <p className="mt-2 font-sans text-xs leading-relaxed text-white/90">
                {t.onboardingDesc}
              </p>
              <Link
                href="/onboarding"
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-feature bg-white px-5 py-2 font-mono text-xs font-bold uppercase tracking-[1.5px] text-[#111827] transition-colors hover:bg-emerald-50"
              >
                {t.profileSelectPuBtn}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Shareable Zero-PII "I Adopted My Polling Unit" Badge */}
      {primarySaved && (
        <AdoptedPuBadgeCard
          pollingUnit={primarySaved.pollingUnit}
          showJustAdoptedBanner={justAdopted}
        />
      )}

      {/* Live Preview of Phase 2.3 & 2.4 Reporting Location Switcher + GPS Helper */}
      <ReportingLocationSwitcher
        primarySavedPu={primarySaved}
        states={states}
        lgas={lgas}
        wards={wards}
        pollingUnits={pollingUnits}
      />

      {/* Profile Preferences Editor & Submission History */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleUpdateProfile}
          className="rounded-feature border border-vt-frame bg-vt-slate/50 p-6 lg:col-span-6"
        >
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[1.5px] text-vt-green">
            <Settings className="h-4 w-4" />
            <span>ACCOUNT SETTINGS</span>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="pf-name"
                className="vt-mono-label mb-1.5 block text-vt-secondary"
              >
                DISPLAY NAME
              </label>
              <input
                id="pf-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="vt-input w-full"
              />
            </div>

            <div>
              <label
                htmlFor="pf-phone"
                className="vt-mono-label mb-1.5 block text-vt-secondary"
              >
                PHONE NUMBER
              </label>
              <input
                id="pf-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+2348012345678"
                className="vt-input w-full font-mono text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="pf-lang"
                className="vt-mono-label mb-1.5 block text-vt-secondary"
              >
                PREFERRED INTERFACE LANGUAGE
              </label>
              <select
                id="pf-lang"
                value={language}
                onChange={(e) =>
                  setLanguage(
                    e.target.value as "en" | "ha" | "yo" | "ig" | "pcm"
                  )
                }
                className="vt-input w-full"
              >
                <option value="en">English</option>
                <option value="pcm">Nigerian Pidgin</option>
                <option value="ha">Hausa</option>
                <option value="yo">Yoruba</option>
                <option value="ig">Igbo</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="vt-btn-primary disabled:opacity-60"
            >
              {savingProfile ? "SAVING..." : "UPDATE PROFILE"}
            </button>

            {profileSavedMsg && (
              <p className="font-mono text-xs uppercase tracking-[1.3px] text-vt-green">
                {profileSavedMsg}
              </p>
            )}
          </div>
        </form>

        {/* Submission History Panel */}
        <div className="rounded-feature border border-vt-frame bg-vt-slate/50 p-6 lg:col-span-6">
          <span className="vt-mono-label text-vt-green">
            SUBMISSION HISTORY ({submissions.length})
          </span>
          <h3 className="mt-1.5 font-sans text-xl font-bold text-vt-white">
            Your Documented Polling-Unit Reports
          </h3>

          {submissions.length === 0 ? (
            <div className="mt-6 rounded-tile border border-vt-frame bg-vt-canvas p-6">
              <p className="font-sans text-sm text-vt-muted">
                No election result submissions recorded yet. Your saved polling
                unit profile is ready to submit your first report.
              </p>
              <Link href="/submit" className="vt-btn-primary mt-4">
                SUBMIT POLLING-UNIT RESULT
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {submissions.map((sub) => (
                <li
                  key={sub.id}
                  className="rounded-tile border border-vt-frame bg-vt-canvas p-4"
                >
                  <Link href={`/submissions/${sub.id}`} className="block group">
                    <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[1.4px]">
                      <span className="font-bold text-vt-green group-hover:text-vt-hover">
                        {sub.evidenceReferenceNo}
                      </span>
                      <span className="text-vt-secondary">{sub.status}</span>
                    </div>
                    <p className="mt-1 font-sans text-sm font-bold text-vt-white group-hover:text-vt-hover">
                      {sub.electionTitle}
                    </p>
                    <p className="font-mono text-[11px] uppercase text-vt-secondary">
                      PU {sub.pollingUnitCode} · {sub.pollingUnitName}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Independent Reviewer Accreditation Card (for non-staff citizens) */}
      {!["INDEPENDENT_REVIEWER", "AUDITOR", "ADMIN"].includes(citizen.user.role) && (
        <section className="rounded-feature border border-vt-frame bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="vt-mono-label text-vt-green">
                CIVIC VERIFICATION ACCREDITATION
              </span>
              <h3 className="mt-1 font-sans text-xl font-bold text-vt-white">
                Apply to Become an Independent Form EC8A Reviewer
              </h3>
            </div>
            <Link href="/partners" className="vt-btn-outline text-xs">
              OBSERVERS &amp; PARTNERS PORTAL
            </Link>
          </div>
          <p className="text-sm text-vt-muted">
            Accredited Independent Reviewers perform blind double-entry
            transcription and adjudicate polling-unit conflicts. Active Political
            Party delegates are automatically excluded to preserve neutrality.
          </p>

          {revMsg && (
            <div className="rounded-ledger border border-vt-green bg-emerald-50 p-3 text-sm text-emerald-950">
              {revMsg}
            </div>
          )}
          {revErr && (
            <div className="rounded-ledger border border-red-400 bg-red-50 p-3 text-sm text-red-900">
              {revErr}
            </div>
          )}

          <form onSubmit={handleSubmitReviewerApp} className="space-y-3">
            <div>
              <label className="vt-mono-label text-vt-secondary">
                Civic / Observer Affiliation (Optional)
              </label>
              <input
                value={revOrg}
                onChange={(e) => setRevOrg(e.target.value)}
                placeholder="e.g. Independent Civic Observer or CSO name"
                className="vt-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="vt-mono-label text-vt-secondary">
                Verification Experience &amp; Languages
              </label>
              <textarea
                required
                minLength={20}
                rows={3}
                value={revMotivation}
                onChange={(e) => setRevMotivation(e.target.value)}
                placeholder="Briefly describe your election observation or civic data verification experience (min 20 characters)..."
                className="vt-input mt-1 w-full"
              />
            </div>
            <label className="flex items-start gap-2.5 text-xs text-vt-white">
              <input
                type="checkbox"
                required
                checked={revAttested}
                onChange={(e) => setRevAttested(e.target.checked)}
                className="mt-0.5"
              />
              <span>{NON_PARTISAN_ATTESTATION_TEXT}</span>
            </label>
            <button
              type="submit"
              disabled={revSubmitting}
              className="vt-btn-primary text-xs"
            >
              {revSubmitting
                ? "SUBMITTING APPLICATION..."
                : "SUBMIT REVIEWER APPLICATION"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
