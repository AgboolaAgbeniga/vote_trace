"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AlertCircle, Shield } from "lucide-react";
import { GoogleOAuthButton } from "@/components/google-oauth-button";
import { useLocale } from "@/lib/locale-context";
import { sanitizeRelativeNextPath } from "@/lib/partner-invite-utils";

function RegisterFormInner() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeRelativeNextPath(searchParams.get("next"));
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, phone, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error ?? "Registration failed.");
      }

      const params = new URLSearchParams();
      if (email.trim()) params.set("email", email.trim().toLowerCase());
      if (phone.trim()) params.set("phone", phone.trim());
      if (json?.meta?.devOtpHint) params.set("dev_otp", "123456");
      if (nextPath) params.set("next", nextPath);
      const qs = params.toString();
      router.push(`/verify${qs ? `?${qs}` : ""}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-feature border border-vt-frame bg-white p-5 shadow-sm sm:p-6 lg:col-span-7 lg:p-8">
      <span className="vt-mono-label text-vt-green">
        FASTEST ONBOARDING
      </span>
      <div className="mt-3">
        <GoogleOAuthButton nextPath={nextPath} />
      </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-vt-frame" />
            <span className="font-mono text-[10px] uppercase tracking-[1.5px] text-vt-secondary">
              {t.registerDivider}
            </span>
            <div className="h-px flex-1 bg-vt-frame" />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-ledger border border-vt-error bg-vt-error/10 p-3 font-sans text-xs text-vt-white"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-vt-error" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="vt-mono-label mb-1.5 block text-vt-secondary"
              >
                {t.registerDisplayNameLabel}
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Amina Bello"
                className="vt-input w-full"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-email"
                  className="vt-mono-label mb-1.5 block text-vt-secondary"
                >
                  {t.registerEmailLabel}
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="vt-input w-full"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="vt-mono-label mb-1.5 block text-vt-secondary"
                >
                  {t.registerPhoneLabel}
                </label>
                <input
                  id="reg-phone"
                  name="tel"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+2348012345678"
                  className="vt-input w-full font-mono text-base sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="vt-mono-label mb-1.5 block text-vt-secondary"
              >
                {t.registerPasswordLabel}
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                className="vt-input w-full"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="vt-btn-primary mt-2 w-full disabled:opacity-60"
            >
              {loading ? t.commonLoading : t.registerSubmitBtn}
            </button>
          </form>

          <p className="mt-6 text-center font-sans text-xs text-vt-secondary">
            {t.registerHaveAccount}{" "}
            <Link
              href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
              className="vt-link font-bold text-vt-green"
            >
              {t.registerSignInLink}
            </Link>
          </p>
        </div>
  );
}

export default function RegisterPage() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-16">
      <div className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="vt-mono-label text-vt-green">
            {t.registerEyebrow}
          </span>
          <h1 className="mt-2 font-display text-[38px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[52px] lg:text-[60px]">
            {t.registerTitle}
          </h1>
          <p className="mt-3 font-sans text-base leading-relaxed text-vt-muted">
            {t.registerDesc}
          </p>

          <div className="mt-6 rounded-tile bg-vt-flag p-5 text-white">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-emerald-100">
              <Shield className="h-4 w-4" />
              <span>{t.registerPrivacyTitle}</span>
            </div>
            <p className="mt-2 font-sans text-xs leading-relaxed text-white/95">
              {t.registerPrivacyDesc}
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="rounded-feature border border-vt-frame bg-vt-slate p-8 text-center font-mono text-xs uppercase tracking-[1.5px] text-vt-secondary lg:col-span-7">
              LOADING REGISTRATION...
            </div>
          }
        >
          <RegisterFormInner />
        </Suspense>
      </div>
    </div>
  );
}
