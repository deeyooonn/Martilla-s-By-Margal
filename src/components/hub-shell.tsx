"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Calendar, LayoutGrid, Search, ShieldCheck, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

export type HubView = "schedule" | "rates" | "lookup" | "policies";

interface HubShellProps {
  activeView: HubView;
  onSelectView?: (view: HubView) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: HubView;
  label: string;
  shortLabel: string;
  href: string;
  icon: typeof Calendar;
}> = [
  {
    id: "schedule",
    label: "Schedule & Calendar",
    shortLabel: "Schedule",
    href: "/hub",
    icon: Calendar,
  },
  {
    id: "rates",
    label: "Courts & Rates",
    shortLabel: "Courts",
    href: "/hub?view=rates",
    icon: LayoutGrid,
  },
  {
    id: "lookup",
    label: "Find My Booking",
    shortLabel: "Lookup",
    href: "/hub?view=lookup",
    icon: Search,
  },
  {
    id: "policies",
    label: "Policies & Visit",
    shortLabel: "Policies",
    href: "/policies",
    icon: ShieldCheck,
  },
];

export function HubShell({ activeView, onSelectView, children }: HubShellProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-paper-50 text-navy-900">
      {/* Desktop Left Sidebar with subtle court backdrop (Stitch layout) */}
      <aside className="relative overflow-hidden hidden lg:flex lg:w-64 lg:flex-col lg:justify-between bg-surface border-r border-concrete-200 p-6 shrink-0">
        <img
          src="/images/courts/court-night-fence.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-[60%_48%] opacity-25"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-surface/80 via-surface/50 to-surface/85"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-8">
          <BrandLogo href="/" />

          <nav aria-label="Booking Hub views" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const useClientSwitch = Boolean(onSelectView) && item.id !== "policies";

              const content = (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="hub-nav-pill"
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      className="absolute inset-0 rounded-md bg-blue-700/10 border border-blue-700/25"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 stroke-[1.75] shrink-0 ${
                      isActive ? "text-blue-700" : "text-slate-600"
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`relative z-10 text-[13px] font-medium ${
                      isActive ? "text-blue-700" : "text-slate-600"
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              );

              if (useClientSwitch && onSelectView) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectView(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className="relative w-full flex items-center gap-2.5 rounded-md px-3.5 py-2.5 min-h-[44px] text-left hover:bg-paper-50/70 transition-colors cursor-pointer"
                  >
                    {content}
                  </button>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className="relative w-full flex items-center gap-2.5 rounded-md px-3.5 py-2.5 min-h-[44px] hover:bg-paper-50/70 transition-colors"
                >
                  {content}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="relative z-10 flex flex-col gap-4 pt-6 border-t border-concrete-200">
          <div className="rounded border border-concrete-200 bg-paper-50 p-3">
            <span className="text-xs font-medium text-navy-900 block">
              Guest checkout only
            </span>
            <span className="text-xs text-slate-600 block">
              No player account needed.
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-blue-700 hover:underline"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Header + Segmented View Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface border-b border-concrete-200">
        <div className="px-6 py-2.5 flex items-center justify-between gap-2">
          <BrandLogo href="/" size="sm" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/" className="text-xs font-medium text-blue-700">
              Home
            </Link>
          </div>
        </div>
        <nav
          aria-label="Mobile Booking Hub views"
          className="px-6 pb-2.5 grid grid-cols-4 gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const useClientSwitch = Boolean(onSelectView) && item.id !== "policies";
            const cls = `rounded px-2 py-2 min-h-[44px] text-xs text-center flex items-center justify-center transition-colors ${
              isActive
                ? "bg-blue-700/10 text-blue-700 border border-blue-700/25 font-medium"
                : "text-slate-600"
            }`;

            if (useClientSwitch && onSelectView) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className={cls}
                >
                  {item.shortLabel}
                </button>
              );
            }

            return (
              <Link key={item.id} href={item.href} className={cls}>
                {item.shortLabel}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between px-8 py-3 border-b border-concrete-200/40 bg-gradient-to-b from-navy-900/10 to-paper-50">
          <span className="text-xs text-navy-900">
            Martila&apos;s · Booking Hub
          </span>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/"
              className="text-xs text-navy-900 hover:text-blue-700"
            >
              ← Back to home
            </Link>
          </div>
        </header>

        <main className="flex-1 min-w-0 p-6 md:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>

        <footer className="bg-gradient-to-t from-navy-900/10 to-paper-50 text-navy-900 border-t border-concrete-200/40 px-6 md:px-8 py-4 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0" aria-hidden="true" />
            <span className="font-display italic text-xs text-navy-900">
              Martila&apos;s by Margal
            </span>
          </div>
          <Link
            href="/admin/login"
            className="text-xs text-blue-700 hover:underline underline-offset-4"
          >
            Admin Sign In
          </Link>
        </footer>
      </div>
    </div>
  );
}
