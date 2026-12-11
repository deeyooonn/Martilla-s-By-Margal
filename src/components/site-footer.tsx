import React from "react";
import Link from "next/link";
import { VENUE_CONFIG } from "@/config/venue";
import { BrandLogo } from "@/components/brand-logo";

/**
 * Footer (brand_book_v1_2.md Section 7.2)
 * - navy-900 background, white text, red-600 top accent rule
 * - Tagline in Barlow Condensed italic
 */
export function SiteFooter() {
  return (
    <footer className="bg-navy-900 text-white border-t-4 border-red-600">
      <div className="max-w-6xl mx-auto px-6 md:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <BrandLogo inverted size="sm" />
            <span className="text-white/75 text-sm">
              by Margal · {VENUE_CONFIG.locationLabel}
            </span>
          </div>
          <p className="font-accent italic font-bold tracking-wider text-base text-white/90">
            {VENUE_CONFIG.tagline}
          </p>
          <p className="text-xs text-white/70">
            {VENUE_CONFIG.facilityType} · {VENUE_CONFIG.operatingHours}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"
        >
          <Link
            href="/hub"
            className="text-white hover:underline underline-offset-4 py-1"
          >
            Booking Hub
          </Link>
          <Link
            href="/hub?view=rates"
            className="text-white hover:underline underline-offset-4 py-1"
          >
            Courts &amp; Rates
          </Link>
          <Link
            href="/policies"
            className="text-white hover:underline underline-offset-4 py-1"
          >
            Policies
          </Link>
          <Link
            href="/admin"
            className="text-white/80 hover:text-white hover:underline underline-offset-4 py-1"
          >
            Admin
          </Link>
        </nav>
      </div>
    </footer>
  );
}
