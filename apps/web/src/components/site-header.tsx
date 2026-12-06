"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, UserCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { LanguageSwitcher } from "@/components/language-switcher";

const NAV_ITEMS = [
  { href: "/dashboard", key: "navDashboard" as const },
  { href: "/discrepancies", key: "navDiscrepancies" as const },
  { href: "/assistant", key: "navAssistant" as const },
  { href: "/map", key: "navMap" as const },
  { href: "/polling-units", key: "navPollingUnits" as const },
  { href: "/parties", key: "navParties" as const },
  { href: "/candidates", key: "navCandidates" as const },
];

interface HeaderUserSummary {
  displayName: string;
  role: string;
  savedPuCode: string | null;
}

export function SiteHeader() {
  const pathname = usePathname();
  const { t } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userSummary, setUserSummary] = useState<HeaderUserSummary | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/users/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled) return;
        if (json?.data?.profile) {
          setUserSummary({
            displayName: json.data.profile.displayName,
            role: json.data.user?.role ?? "CITIZEN",
            savedPuCode:
              json.data.primaryPollingUnit?.pollingUnit?.puCode ?? null,
          });
        } else {
          setUserSummary(null);
        }
      })
      .catch(() => {
        if (!cancelled) setUserSummary(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-vt-slate bg-vt-canvas">
      <div className="grid h-[3px] w-full grid-cols-3" aria-hidden="true">
        <div className="bg-vt-flag" />
        <div className="bg-vt-white" />
        <div className="bg-vt-flag" />
      </div>

      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-3.5 lg:px-12">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="vt-link flex items-baseline gap-2.5 group"
            aria-label="VoteTrace Nigeria Home"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-vt-green" />
            <span className="font-sans text-xl font-bold tracking-tight text-vt-white group-hover:text-vt-hover">
              VOTETRACE
            </span>
            <span className="rounded-ledger border border-vt-flag bg-vt-flag px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[1.5px] text-vt-white">
              NG · 2027
            </span>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-3.5 xl:gap-5 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href !== "/" &&
                !item.href.startsWith("/#") &&
                pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap py-2 font-mono text-[11px] xl:text-xs font-bold uppercase tracking-[1.3px] xl:tracking-[1.5px] transition-colors duration-150 hover:text-vt-hover ${
                    active
                      ? "text-vt-green shadow-[inset_0_-1px_0_0_#2ED47A]"
                      : "text-vt-white"
                  }`}
                >
                  {t[item.key]}
                </Link>
              );
            })}
            {userSummary &&
              ["INDEPENDENT_REVIEWER", "AUDITOR", "ADMIN"].includes(
                userSummary.role
              ) && (
                <Link
                  href="/review"
                  className={`whitespace-nowrap py-2 font-mono text-xs font-bold uppercase tracking-[1.5px] transition-colors duration-150 hover:text-vt-hover ${
                    pathname.startsWith("/review")
                      ? "text-vt-green shadow-[inset_0_-1px_0_0_#2ED47A]"
                      : "text-vt-green"
                  }`}
                >
                  {t.navReview}
                </Link>
              )}
            {userSummary &&
              ["AUDITOR", "ADMIN"].includes(userSummary.role) && (
                <Link
                  href="/ops"
                  className={`whitespace-nowrap py-2 font-mono text-[11px] xl:text-xs font-bold uppercase tracking-[1.3px] xl:tracking-[1.5px] transition-colors duration-150 hover:text-vt-hover ${
                    pathname.startsWith("/ops")
                      ? "text-vt-amber shadow-[inset_0_-1px_0_0_#F2B705]"
                      : "text-vt-amber"
                  }`}
                >
                  OPS
                </Link>
              )}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageSwitcher compact />
          <Link
            href="/polling-units"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-vt-slate text-vt-white transition-colors duration-150 hover:border-vt-green hover:text-vt-hover"
            aria-label="Search Polling Units"
          >
            <Search className="h-4 w-4" />
          </Link>

          {userSummary ? (
            <>
              <Link href="/submit" className="vt-btn-primary whitespace-nowrap">
                {t.ctaSubmitResult}
              </Link>
              <Link
                href="/profile"
                className="vt-btn-outline gap-2"
              >
                <UserCheck className="h-4 w-4" />
                <span>
                  {userSummary.savedPuCode
                    ? `PU ${userSummary.savedPuCode}`
                    : userSummary.displayName}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="vt-btn-secondary whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[1.4px]"
              >
                {t.ctaSignIn}
              </Link>
              <Link href="/register" className="vt-btn-primary whitespace-nowrap">
                {t.ctaSignUp}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-vt-slate text-vt-white lg:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-vt-slate bg-vt-canvas px-6 py-5 lg:hidden">
          <nav className="flex flex-col gap-4" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 font-mono text-xs font-bold uppercase tracking-[1.6px] text-vt-white hover:text-vt-hover"
              >
                {t[item.key]}
              </Link>
            ))}
            <div className="pt-1">
              <LanguageSwitcher />
            </div>
            {userSummary ? (
              <Link
                href="/profile"
                onClick={() => setMobileOpen(false)}
                className="vt-btn-primary mt-2 w-full"
              >
                MY PROFILE ({userSummary.displayName})
              </Link>
            ) : (
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="vt-btn-secondary w-full font-mono text-xs font-bold uppercase tracking-[1.4px]"
                >
                  SIGN IN
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="vt-btn-primary w-full"
                >
                  CITIZEN SIGN UP
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
