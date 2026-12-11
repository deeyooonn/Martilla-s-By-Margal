import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteFooter } from "@/components/site-footer";
import { LandingScrollMotion } from "@/components/landing-scroll-motion";
import { LandingInteractiveCourts } from "@/components/landing-interactive";

export default function LandingPage() {
  return (
    <div id="top" className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-paper-50 text-navy-900">
      {/* Lenis + GSAP ScrollTrigger — strictly on `/` only */}
      <LandingScrollMotion />

      {/* Minimal Blended Gradient Header (Stitch reference) */}
      <header className="border-b border-concrete-200/40 bg-gradient-to-b from-navy-900/10 to-paper-50 backdrop-blur-md sticky top-0 z-30 shrink-0">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-3 lg:py-2.5 flex items-center justify-between gap-4">
          <BrandLogo href="#top" />

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/hub"
              className="inline-flex items-center justify-center rounded-md shadow-sm bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 px-5 py-2.5 min-h-[44px] text-[15px] font-medium transition-all duration-150 ease-out active:scale-[0.97]"
            >
              Book a court
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-between min-h-0">
        {/* Minimal Two-Column Split Hero with Wall Mural Photo Background */}
        <section className="relative overflow-hidden py-10 lg:py-3 lg:flex-1 lg:flex lg:items-center">
          <img
            src="/images/courts/wall-mural.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-paper-50/90 via-paper-50/55 to-paper-50/90"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Title + 1-line summary + Primary CTA */}
              <div className="lg:col-span-6 flex flex-col gap-3">
                <h1 className="hero-reveal font-display font-medium text-[36px] md:text-[52px] xl:text-[60px] leading-[1.03] tracking-[-0.015em] text-navy-900 text-balance">
                  Play. <em className="italic text-red-600">Rally.</em> Connect.
                </h1>

                <p className="hero-reveal text-[15px] font-medium text-blue-700">
                  Martila&apos;s Pickleball Court by Margal
                </p>

                <p className="hero-reveal text-base text-navy-900 max-w-md">
                  Open daily · 8:00 AM – 12:00 AM
                </p>

                <div className="hero-reveal pt-1">
                  <Link
                    href="/hub"
                    className="inline-flex items-center justify-center rounded-md shadow-sm bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 px-6 py-3 min-h-[44px] text-[15px] font-medium transition-all duration-150 ease-out active:scale-[0.97]"
                  >
                    Open Booking Hub
                  </Link>
                </div>
              </div>

              {/* Right Column: Clean 4-Row Navigation List (Stitch reference) */}
              <nav
                aria-label="Quick actions"
                className="hero-reveal lg:col-span-6 bg-surface/25 backdrop-blur-[2px] border border-navy-900/20 rounded-lg divide-y divide-navy-900/15 overflow-hidden"
              >
                {[
                  { label: "Schedule & Calendar", href: "/hub" },
                  { label: "Courts & Rates", href: "/hub?view=rates" },
                  { label: "Find My Booking", href: "/hub?view=lookup" },
                  { label: "Policies & Visit", href: "/policies" },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="group py-3.5 lg:py-2.5 px-6 flex items-center justify-between gap-4 min-h-[48px] hover:bg-surface/55 transition-colors"
                  >
                    <span className="font-display text-[20px] text-navy-900">
                      {item.label}
                    </span>
                    <ChevronRight
                      className="w-4 h-4 stroke-[1.75] text-slate-600 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </section>

        {/* 01 THE COURTS (Clean 2-Up Cards) */}
        <section
          id="courts"
          className="reveal-section py-10 lg:py-3 border-t border-concrete-200 shrink-0"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-8 flex flex-col gap-3">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <h2 className="font-display text-[26px] md:text-[32px] leading-[1.15] text-navy-900">
                Two distinct courts.
              </h2>

              <Link
                href="/hub"
                className="inline-flex items-center gap-1.5 rounded-md border border-blue-700/25 shadow-sm bg-blue-700/10 text-blue-700 px-4 py-2.5 min-h-[44px] shrink-0 text-[15px] font-medium hover:bg-blue-700/20 hover:border-blue-700/45 active:scale-[0.97] transition-all duration-150"
              >
                <span>See schedule</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <LandingInteractiveCourts />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
