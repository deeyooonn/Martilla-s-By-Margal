import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { LandingScrollMotion } from "@/components/landing-scroll-motion";
import { LandingInteractiveCourts } from "@/components/landing-interactive";
import { VENUE_CONFIG } from "@/config/venue";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-50 text-ink-900">
      {/* Lenis + GSAP ScrollTrigger — strictly on `/` only */}
      <LandingScrollMotion />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-paper-50/95 backdrop-blur-sm border-b border-concrete-200">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between gap-4">
          <BrandLogo href="/" />

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm text-navy-900"
          >
            <a href="#courts" className="hover:text-blue-700 transition-colors">
              Courts
            </a>
            <a
              href="#how-it-works"
              className="hover:text-blue-700 transition-colors"
            >
              How booking works
            </a>
            <a href="#venue" className="hover:text-blue-700 transition-colors">
              Visit
            </a>
            <Link
              href="/policies"
              className="hover:text-blue-700 transition-colors"
            >
              Policies
            </Link>
          </nav>

          {/* Primary CTA: rally-400 fill with ink-900 dark text (never white text) */}
          <Link
            href="/hub"
            className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-rally-400 text-ink-900 font-medium text-sm px-5 py-2.5 min-h-[44px] hover:brightness-95 active:scale-[0.97] transition-all"
          >
            Book a court
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-14 md:py-24 border-b border-concrete-200">
          <div className="max-w-6xl mx-auto px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Fraunces Display H1 with max ONE italic word */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <p className="hero-reveal font-accent italic font-bold uppercase tracking-wider text-sm text-blue-700">
                {VENUE_CONFIG.locationLabel} · Est. {VENUE_CONFIG.establishedYear}
              </p>

              <h1 className="hero-reveal font-display font-medium text-[44px] md:text-[72px] lg:text-[84px] leading-[1.02] tracking-tight text-navy-900">
                Play. <em className="italic text-red-600">Rally.</em> Connect.
              </h1>

              <p className="hero-reveal text-base md:text-lg text-ink-900/90 max-w-[65ch] leading-relaxed">
                Two well-lit covered pickleball courts—
                <span className="font-accent italic font-bold text-blue-700">
                  MARTA
                </span>{" "}
                and{" "}
                <span className="font-accent italic font-bold text-red-600">
                  NILA
                </span>
                —bookable in 2-hour blocks with no player account needed.
              </p>

              {/* Quiet single-line facts row */}
              <p className="hero-reveal text-sm text-slate-600">
                {VENUE_CONFIG.operatingHours} · {VENUE_CONFIG.facilityType} ·
                Guest checkout
              </p>

              <div className="hero-reveal pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/hub"
                  className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-rally-400 text-ink-900 font-medium text-base px-6 py-3 min-h-[44px] hover:brightness-95 active:scale-[0.97] transition-all"
                >
                  Open Booking Hub
                </Link>
                <Link
                  href="/policies"
                  className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-navy-900 text-navy-900 font-medium text-base px-5 py-3 min-h-[44px] hover:bg-navy-900/5 transition-colors"
                >
                  View policies
                </Link>
              </div>
            </div>

            {/* Right Column: Clean 4-Row Quick Navigation Card */}
            <nav
              aria-label="Quick actions"
              className="hero-reveal lg:col-span-5 bg-white border border-concrete-200 rounded-[var(--radius-card)] divide-y divide-concrete-200 overflow-hidden"
            >
              {[
                {
                  title: "Schedule & Calendar",
                  sub: "Pick a 2-hour block on MARTA or NILA",
                  href: "/hub",
                },
                {
                  title: "Courts & Rates",
                  sub: "Compare courts and view current rates",
                  href: "/hub?view=rates",
                },
                {
                  title: "Find My Booking",
                  sub: "Look up your reference code or phone",
                  href: "/hub?view=lookup",
                },
                {
                  title: "Policies & Visit",
                  sub: "Hours, court rules, and non-refundable policy",
                  href: "/policies",
                },
              ].map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group px-6 py-4 flex items-center justify-between gap-4 min-h-[68px] hover:bg-paper-50 transition-colors"
                >
                  <div>
                    <p className="font-display text-lg text-navy-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600">{item.sub}</p>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 stroke-[1.75] text-slate-600 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </nav>
          </div>
        </section>

        {/* 01 — Two distinct courts + Interactive Two-Paddle Switcher */}
        <section
          id="courts"
          className="reveal-section py-14 md:py-24 border-b border-concrete-200"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-8 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-accent italic font-extrabold text-3xl text-navy-900 leading-none">
                  01
                </span>
                <h2 className="font-display text-[36px] md:text-[52px] leading-[1.05] text-navy-900">
                  Two distinct courts
                </h2>
              </div>
              <p className="text-sm text-slate-600 max-w-md">
                Named after the people behind the court—<strong>MARTA</strong>{" "}
                in blue and <strong>NILA</strong> in red.
              </p>
            </div>

            <LandingInteractiveCourts />
          </div>
        </section>

        {/* 02 — How booking works */}
        <section
          id="how-it-works"
          className="reveal-section py-14 md:py-24 border-b border-concrete-200 bg-white"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-8 flex flex-col gap-10">
            <div className="flex flex-col gap-2">
              <span className="font-accent italic font-extrabold text-3xl text-red-600 leading-none">
                02
              </span>
              <h2 className="font-display text-[36px] md:text-[52px] leading-[1.05] text-navy-900">
                How booking works
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: "01",
                  title: "Pick your time",
                  body: "Open the 7-day calendar, filter by MARTA, NILA, or Both courts, and choose an available 2-hour block.",
                },
                {
                  num: "02",
                  title: "Review your booking",
                  body: "Enter your name and mobile number—no account required. We hold your slot for 10:00 minutes while you pay the downpayment.",
                },
                {
                  num: "03",
                  title: "Play on the court",
                  body: "Save your reference code, arrive 10 minutes early in non-marking court shoes, and enjoy your session.",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="bg-paper-50 border border-concrete-200 rounded-[var(--radius-card)] p-6 flex flex-col gap-3"
                >
                  <span className="font-accent italic font-bold text-2xl text-blue-700 leading-none">
                    {step.num}
                  </span>
                  <h3 className="font-display text-[22px] text-navy-900">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-concrete-200">
              <p className="text-sm text-slate-600">
                {VENUE_CONFIG.policyStatement}
              </p>
              <Link
                href="/hub"
                className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-rally-400 text-ink-900 font-medium text-sm px-5 py-2.5 min-h-[44px] hover:brightness-95 active:scale-[0.97] transition-all"
              >
                Pick this slot
              </Link>
            </div>
          </div>
        </section>

        {/* 03 — Visit the venue (Clean venue photo strip, zero overlays) */}
        <section id="venue" className="reveal-section py-14 md:py-24">
          <div className="max-w-6xl mx-auto px-6 md:px-8 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-accent italic font-extrabold text-3xl text-navy-900 leading-none">
                  03
                </span>
                <h2 className="font-display text-[36px] md:text-[52px] leading-[1.05] text-navy-900">
                  Visit the venue
                </h2>
              </div>
              <p className="text-sm text-slate-600">
                {VENUE_CONFIG.contact.address} · {VENUE_CONFIG.operatingHours}
              </p>
            </div>

            {/* Clean 3-photo venue strip — no gradient fades or overlays */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <figure className="bg-white border border-concrete-200 rounded-[var(--radius-card)] overflow-hidden">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={VENUE_CONFIG.courts.MARTA.wallImage}
                    alt={VENUE_CONFIG.courts.MARTA.wallImageAlt}
                    className="w-full h-full object-cover block"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs text-slate-600">
                  MARTA painted wall wordmark behind Court 1
                </figcaption>
              </figure>

              <figure className="bg-white border border-concrete-200 rounded-[var(--radius-card)] overflow-hidden">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={VENUE_CONFIG.courts.NILA.wallImage}
                    alt={VENUE_CONFIG.courts.NILA.wallImageAlt}
                    className="w-full h-full object-cover block"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs text-slate-600">
                  NILA painted wall wordmark behind Court 2
                </figcaption>
              </figure>

              <figure className="bg-white border border-concrete-200 rounded-[var(--radius-card)] overflow-hidden">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src="/images/courts/court-night-fence.jpg"
                    alt="Night lighting inside Martila's covered pickleball courts with scoreboard and mural"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs text-slate-600">
                  Covered lighting until 12:00 AM daily
                </figcaption>
              </figure>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
