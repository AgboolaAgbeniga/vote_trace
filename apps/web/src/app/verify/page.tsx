"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import { sanitizeRelativeNextPath } from "@/lib/partner-invite-utils";

function VerifyOtpInner() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const devOtp = searchParams.get("dev_otp");
  const initialEmail = searchParams.get("email") ?? "";
  const initialPhone = searchParams.get("phone") ?? "";
  const nextPath = sanitizeRelativeNextPath(searchParams.get("next"));

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState(devOtp ?? "");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/v1/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          email: email.trim() || undefined,
          phone: initialPhone.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error ?? "Verification failed.");
      }

      const hasSession = Boolean(json?.meta?.hasSession);
      setSuccessMsg(
        hasSession
          ? "Verification successful! Redirecting to Polling Unit setup..."
          : "Verification successful! Redirecting you to Sign In..."
      );

      setTimeout(() => {
        const verifiedTarget = nextPath
          ? `/login?verified=1&next=${encodeURIComponent(nextPath)}`
          : "/login?verified=1";
        router.push(hasSession ? (nextPath ?? "/onboarding") : verifiedTarget);
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-feature border border-vt-frame bg-white p-5 shadow-sm sm:p-6 lg:p-8">
      {devOtp && (
        <div className="mb-5 flex items-start gap-2 rounded-ledger border border-vt-emerald bg-vt-mint-tint p-3 font-mono text-xs uppercase tracking-[1.3px] text-vt-rail">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
          <span>
            LOCAL DEV ADAPTER ACTIVE: TEST VERIFICATION CODE PRE-FILLED ({devOtp}
            ).
          </span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2 rounded-ledger border border-vt-green bg-vt-mint-tint p-3 font-mono text-xs uppercase tracking-[1.3px] text-vt-rail"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-green" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-ledger border border-vt-error bg-vt-error/10 p-3 font-sans text-xs text-vt-white"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-vt-error" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-4">
        {!initialPhone && (
          <div>
            <label
              htmlFor="otp-email"
              className="vt-mono-label mb-1.5 block text-vt-secondary"
            >
              {t.registerEmailLabel}
            </label>
            <input
              id="otp-email"
              type="email"
              required={!initialPhone}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="vt-input w-full"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="otp-code"
            className="vt-mono-label mb-1.5 block text-vt-secondary"
          >
            {t.verifyOtpLabel}
          </label>
          <input
            id="otp-code"
            type="text"
            inputMode="numeric"
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className="vt-input w-full text-center font-mono text-xl tracking-[6px] tabular-nums"
          />
        </div>

        <button
          type="submit"
          disabled={loading || Boolean(successMsg)}
          className="vt-btn-primary w-full disabled:opacity-60"
        >
          {loading
            ? t.commonLoading
            : t.verifySubmitBtn}
        </button>
      </form>

      <div className="mt-5 text-center">
        <Link
          href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
          className="vt-link font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary"
        >
          {t.ctaSignIn} →
        </Link>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 text-center">
          <span className="vt-mono-label text-vt-green">
            {t.verifyEyebrow}
          </span>
          <h1 className="mt-2 font-display text-[36px] uppercase leading-[0.94] tracking-[1px] text-vt-white sm:text-[52px] lg:text-[60px]">
            {t.verifyTitle}
          </h1>
          <p className="mt-2 font-sans text-sm text-vt-muted">
            {t.verifyDesc}
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-feature border border-vt-frame bg-vt-slate p-8 text-center font-mono text-xs uppercase tracking-[1.5px] text-vt-secondary">
              LOADING VERIFICATION...
            </div>
          }
        >
          <VerifyOtpInner />
        </Suspense>
      </div>
    </div>
  );
}
