import React from "react";
import Link from "next/link";
import { VENUE_CONFIG } from "@/config/venue";

/**
 * Blended Gradient Footer matching the Stitch design system
 */
export function SiteFooter() {
  return (
    <footer className="bg-gradient-to-t from-navy-900/10 to-paper-50 text-navy-900 border-t border-concrete-200/40">
      <div className="max-w-6xl mx-auto px-6 md:px-8 py-6 pr-20 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="w-3 h-3 rounded-full bg-red-600 shrink-0"
            aria-hidden="true"
          />
          <span className="font-display italic text-[15px] text-navy-900">
            Martila&apos;s by Margal
          </span>
          <span className="text-slate-600 text-xs">
            · {VENUE_CONFIG.locationLabel} · {VENUE_CONFIG.operatingHours}
          </span>
        </div>

        <nav
          aria-label="Footer links"
          className="flex flex-wrap items-center gap-4 text-xs"
        >
          <Link
            href="/hub"
            className="text-navy-900 hover:text-blue-700 underline underline-offset-4"
          >
            Booking Hub
          </Link>
          <Link
            href="/hub?view=rates"
            className="text-navy-900 hover:text-blue-700 underline underline-offset-4"
          >
            Courts &amp; Rates
          </Link>
          <Link
            href="/policies"
            className="text-navy-900 hover:text-blue-700 underline underline-offset-4"
          >
            Policies
          </Link>
          <Link
            href="/admin/login"
            className="text-blue-700 hover:text-navy-900 underline underline-offset-4"
          >
            Admin Sign In
          </Link>
        </nav>
      </div>
    </footer>
  );
}
