"use client";

import { useState } from "react";
import { useLocale } from "@/lib/locale-context";

export function GoogleOAuthButton({
  label,
  nextPath,
}: {
  label?: string;
  nextPath?: string | null;
}) {
  const { t } = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/auth/oauth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          next: nextPath ?? undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.data?.redirectUrl) {
        throw new Error(json?.error ?? "Unable to start Google sign-in.");
      }
      window.location.href = json.data.redirectUrl;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Google sign-in failed. Try again."
      );
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        className="inline-flex min-h-[46px] w-full items-center justify-center gap-3 rounded-feature border border-[#CBD5E1] bg-white px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-[1.5px] text-[#111827] shadow-sm transition-colors duration-150 hover:border-vt-green hover:bg-vt-slate disabled:opacity-60"
      >
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="#131313"
            d="M21.35 11.1H12v2.92h5.35c-.23 1.38-1.4 4.04-5.35 4.04-3.22 0-5.85-2.67-5.85-5.96s2.63-5.96 5.85-5.96c1.84 0 3.07.78 3.77 1.45l2.57-2.48C16.69 3.56 14.55 2.6 12 2.6 6.81 2.6 2.6 6.81 2.6 12s4.21 9.4 9.4 9.4c5.43 0 9.03-3.82 9.03-9.19 0-.62-.07-1.09-.18-1.56Z"
          />
        </svg>
        <span>{loading ? t.oauthConnectingGoogle : (label ?? t.oauthContinueGoogle)}</span>
      </button>
      {error && (
        <p className="mt-2 font-sans text-xs text-vt-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
