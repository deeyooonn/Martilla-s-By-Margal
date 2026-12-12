"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useShouldReduceMotion, useTempoTransition } from "@animate-ui/react/utils/motion";
import { Calendar, Clock, LayoutGrid, Search, ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { venueClock } from "@/lib/venue-time";

export type HubView = "schedule" | "rates" | "lookup";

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
  ];

export function HubShell({ activeView, onSelectView, children }: HubShellProps) {
  const [now, setNow] = useState<Date | null>(null);
  const reduceMotion = useShouldReduceMotion();
  const selectionTransition = useTempoTransition({
    duration: reduceMotion ? 0 : 0.2,
    ease: [0.2, 0, 0, 1],
  });

  useEffect(() => {
    const updateClock = () => setNow(new Date());
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const clock = (
    <div className="inline-flex shrink-0 items-center gap-1.5 text-xs text-slate-600">
      <Clock size={14} aria-hidden="true" />
      <span className="hidden sm:inline">Manila time</span>
      <span className="sr-only sm:hidden">Manila time</span>
      <time className="whitespace-nowrap tabular-nums text-navy-900" dateTime={now?.toISOString()}>
        {now ? venueClock.format(now) : "—"}
      </time>
    </div>
  );

  return (
    <div className="venue-canvas min-h-screen flex flex-col lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] text-navy-900">
      <SiteHeader
        action={clock}
        navigation={
          <nav
            aria-label="Mobile Booking Hub views"
            className="grid grid-cols-3 gap-1 px-4 pb-2 lg:hidden"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              const useClientSwitch = Boolean(onSelectView);
              const cls = `relative rounded-control px-1 py-2 min-h-11 text-xs text-center flex items-center justify-center transition-colors ${isActive ? "text-blue-700 font-semibold" : "text-slate-600"}`;
              const content = (
                <>
                  {isActive && (
                    <motion.span
                      aria-hidden="true"
                      layoutId={reduceMotion ? undefined : "mobile-hub-nav-pill"}
                      transition={selectionTransition}
                      className="absolute inset-0 rounded-control border border-blue-700/25 bg-blue-700/10"
                    />
                  )}
                  <span className="relative">{item.shortLabel}</span>
                </>
              );

              if (useClientSwitch && onSelectView) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectView(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cls}
                  >
                    {content}
                  </button>
                );
              }

              return (
                <Link key={item.id} href={item.href} aria-current={isActive ? "page" : undefined} className={cls}>
                  {content}
                </Link>
              );
            })}
          </nav>
        }
      />
      <aside className="booking-sidebar hidden lg:flex lg:w-64 lg:flex-col lg:justify-between bg-surface border-r border-concrete-200 p-6 shrink-0">
        <div className="flex flex-col gap-4">
          <nav aria-label="Booking Hub views" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const useClientSwitch = Boolean(onSelectView);

              const content = (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={reduceMotion ? undefined : "hub-nav-pill"}
                      transition={selectionTransition}
                      className="absolute inset-0 rounded-md bg-blue-700/10 border border-blue-700/25"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 stroke-[1.75] shrink-0 ${isActive ? "text-blue-700" : "text-slate-600"
                      }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`relative z-10 text-[13px] font-medium ${isActive ? "text-blue-700" : "text-slate-600"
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
                    className="text-action relative w-full justify-start py-2.5 text-left"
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
                  className="text-action relative w-full justify-start py-2.5 text-left"
                >
                  {content}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-4 pt-6 border-t border-concrete-200">
          <div className="rounded border border-concrete-200 bg-paper-50 p-3">
            <span className="text-xs font-medium text-navy-900 block">
              Book as a guest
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

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 md:p-8 w-full">
          {children}
        </main>

        <SiteFooter reserveChatSpace />
      </div>
    </div>
  );
}
