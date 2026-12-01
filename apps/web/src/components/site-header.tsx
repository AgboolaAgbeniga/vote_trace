"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/polling-units", label: "POLLING UNITS" },
  { href: "/parties", label: "POLITICAL PARTIES" },
  { href: "/candidates", label: "2027 CANDIDATES" },
  { href: "/#evidence-stream", label: "EVIDENCE LEDGER" },
  { href: "/#api-explorer", label: "OPEN API V1" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-vt-slate bg-vt-canvas">
      {/* Nigerian Tricolor 3px Top Hairline Accent */}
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
            className="hidden items-center gap-5 lg:flex"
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
                  className={`py-2 font-mono text-xs font-bold uppercase tracking-[1.5px] transition-colors duration-150 hover:text-vt-hover ${
                    active
                      ? "text-vt-green shadow-[inset_0_-1px_0_0_#2ED47A]"
                      : "text-vt-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/polling-units"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-vt-slate text-vt-white transition-colors duration-150 hover:border-vt-green hover:text-vt-hover"
            aria-label="Search Polling Units"
          >
            <Search className="h-4 w-4" />
          </Link>
          <Link href="/#phase-roadmap" className="vt-btn-primary">
            PHASE 1 DIRECTORY LIVE
          </Link>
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
                {item.label}
              </Link>
            ))}
            <Link
              href="/polling-units"
              onClick={() => setMobileOpen(false)}
              className="vt-btn-primary mt-2 w-full"
            >
              EXPLORE 176,846 POLLING UNITS
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
