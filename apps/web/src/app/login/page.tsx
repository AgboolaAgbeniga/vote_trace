"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AlertCircle } from "lucide-react";
import { GoogleOAuthButton } from "@/components/google-oauth-button";
import { useLocale } from "@/lib/locale-context";
import { sanitizeRelativeNextPath } from "@/lib/partner-invite-utils";

function LoginFormInner() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("error");
  const nextPath = sanitizeRelativeNextPath(searchParams.get("next"));

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(oauthError);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error ?? "Invalid login credentials.");
      }

      const hasSavedPu = Boolean(json?.data?.primaryPollingUnit);
      router.push(nextPath ?? (hasSavedPu ? "/profile" : "/onboarding"));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
      <GoogleOAuthButton nextPath={nextPath} />

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-vt-frame" />
        <span className="font-mono text-[10px] uppercase tracking-[1.5px] text-vt-secondary">
          {t.loginDivider}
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
            htmlFor="login-id"
            className="vt-mono-label mb-1.5 block text-vt-secondary"
          >
            {t.loginIdentifierLabel}
          </label>
          <input
            id="login-id"
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@example.com or +2348012345678"
            className="vt-input w-full"
          />
        </div>

        <div>
          <label
            htmlFor="login-pw"
            className="vt-mono-label mb-1.5 block text-vt-secondary"
          >
            {t.loginPasswordLabel}
          </label>
          <input
            id="login-pw"
            type="password"
            required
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
          {loading ? t.loginSubmittingBtn : t.loginSubmitBtn}
        </button>
      </form>

      <p className="mt-6 text-center font-sans text-xs text-vt-secondary">
        {t.loginNoAccount}{" "}
        <Link
          href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"}
          className="vt-link font-bold text-vt-green"
        >
          {t.loginCreateLink}
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 text-center">
          <span className="vt-mono-label text-vt-green">{t.loginEyebrow}</span>
          <h1 className="mt-2 font-display text-[36px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[52px] lg:text-[60px]">
            {t.loginTitle}
          </h1>
          <p className="mt-2 font-sans text-base text-vt-muted">
            {t.loginDesc}
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-feature border border-vt-frame bg-vt-slate p-8 text-center font-mono text-xs uppercase tracking-[1.5px] text-vt-secondary">
              LOADING AUTHENTICATION...
            </div>
          }
        >
          <LoginFormInner />
        </Suspense>
      </div>
    </div>
  );
}
