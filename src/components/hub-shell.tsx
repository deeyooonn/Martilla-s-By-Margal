"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Calendar, LayoutGrid, Search, ShieldCheck, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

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
    <div className="min-h-screen flex flex-col lg:flex-row bg-paper-50 text-ink-900">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:justify-between bg-white border-r border-concrete-200 p-6 shrink-0">
        <div className="flex flex-col gap-8">
          <BrandLogo href="/" />

          <nav aria-label="Booking Hub views" className="flex flex-col gap-1.5">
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
                      className="absolute inset-0 rounded-[var(--radius-control)] bg-navy-900"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 stroke-[1.75] shrink-0 ${
                      isActive ? "text-white" : "text-slate-600"
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`relative z-10 text-sm font-medium ${
                      isActive ? "text-white" : "text-ink-900"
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
                    className="relative w-full flex items-center gap-2.5 rounded-[var(--radius-control)] px-3.5 py-2.5 min-h-[44px] text-left hover:bg-paper-50 transition-colors cursor-pointer"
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
                  className="relative w-full flex items-center gap-2.5 rounded-[var(--radius-control)] px-3.5 py-2.5 min-h-[44px] hover:bg-paper-50 transition-colors"
                >
                  {content}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-4 pt-6 border-t border-concrete-200">
          <div className="rounded-[var(--radius-control)] border border-concrete-200 bg-paper-50 p-3">
            <p className="text-xs font-medium text-navy-900">Guest checkout only</p>
            <p className="text-xs text-slate-600">No player account needed.</p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-blue-700 hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Header + Segmented View Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-concrete-200">
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <BrandLogo href="/" size="sm" />
          <Link href="/" className="text-xs font-medium text-blue-700 hover:underline">
            Home
          </Link>
        </div>
        <nav
          aria-label="Mobile Booking Hub views"
          className="px-4 pb-3 grid grid-cols-4 gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const useClientSwitch = Boolean(onSelectView) && item.id !== "policies";
            const cls = `rounded-[var(--radius-control)] px-2 py-2 min-h-[44px] text-xs font-medium flex items-center justify-center text-center transition-colors ${
              isActive
                ? "bg-navy-900 text-white"
                : "text-slate-600 bg-paper-50 border border-concrete-200"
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
        <header className="hidden lg:flex items-center justify-between px-8 py-3.5 border-b border-concrete-200 bg-white">
          <span className="text-xs font-medium text-slate-600">
            Martila&apos;s Pickleball Court by Margal · Booking Hub
          </span>
          <Link
            href="/"
            className="text-xs font-medium text-navy-900 hover:text-blue-700 hover:underline underline-offset-4"
          >
            Back to home
          </Link>
        </header>

        <main className="flex-1 min-w-0 p-4 md:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
