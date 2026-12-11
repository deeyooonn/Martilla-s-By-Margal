import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteFooter } from "@/components/site-footer";
import { LandingScrollMotion } from "@/components/landing-scroll-motion";
import { LandingCourts } from "@/components/landing-interactive";
import { VENUE_CONFIG } from "@/config/venue";

const quickActions = [
  { href: "/hub", label: "Schedule & Calendar" },
  { href: "/hub?view=rates", label: "Courts & Rates" },
  { href: "/hub?view=lookup", label: "Find My Booking" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper-50 text-navy-900">
      <LandingScrollMotion />

      <header className="stitch-header sticky top-0 z-30 border-b border-concrete-200">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-3 px-5 py-1.5 sm:px-8 lg:px-10 xl:px-12">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/hub" className="outline-action">
              Booking hub
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section aria-labelledby="landing-title" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
          <div className="grid items-center gap-7 md:grid-cols-[0.88fr_1.12fr] md:gap-8 lg:gap-16 xl:gap-20">
            <div className="min-w-0">
              <h1
                id="landing-title"
                className="hero-reveal font-display text-[clamp(2.85rem,6.4vw,5.7rem)] leading-[1.06] tracking-[-0.035em] text-balance"
              >
                Play. <em className="italic text-red-600 dark:text-red-400">Rally.</em>{" "}<span className="md:block">Connect.</span>
              </h1>
              <p className="hero-reveal mt-3 text-sm font-semibold text-blue-700 sm:text-base">
                Covered pickleball at {VENUE_CONFIG.locationLabel}
              </p>
              <p className="hero-reveal mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {VENUE_CONFIG.locationLabel} · {VENUE_CONFIG.operatingHours}
              </p>
              <div className="hero-reveal mt-5 sm:mt-6">
                <Link href="/hub" className="primary-action border-rally-400/30 bg-held-bg text-ink-900 hover:border-rally-400/60 hover:bg-held-bg">
                  Book a court <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            <div className="min-w-0">
              <div
                role="img"
                aria-label="MARTA covered court and the painted venue logo under the evening lights"
                className="stitch-night-court aspect-[4/3] w-full rounded-card border border-concrete-200 lg:aspect-[3/2]"
              />
            </div>
          </div>

          <nav aria-label="Quick actions" className="mx-auto mt-5 grid w-full max-w-3xl grid-cols-3 gap-px overflow-hidden rounded-control border border-concrete-200 bg-concrete-200 sm:mt-6">
            {quickActions.map(({ href, label }) => (
              <Link key={href} href={href} className="group flex min-h-14 items-center justify-center gap-1.5 bg-surface px-1.5 py-2.5 text-center text-xs font-semibold leading-tight text-navy-900 transition-colors hover:bg-paper-50 hover:text-blue-700 focus-visible:outline-offset-[-3px] sm:gap-2 sm:px-2.5 sm:text-sm">
                {label}
                <ChevronRight aria-hidden="true" size={17} strokeWidth={1.75} className="hidden shrink-0 sm:block text-slate-600 transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-1" />
              </Link>
            ))}
          </nav>
        </section>

        <section id="courts" aria-labelledby="courts-title" className="scroll-mt-24 border-y border-concrete-200 bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-9">
              <h2 id="courts-title" className="reveal-on-scroll font-display text-[clamp(1.85rem,3.5vw,2.5rem)] leading-none tracking-[-0.045em]">
                The courts
              </h2>
              <Link href="/hub?view=rates" className="landing-text-link inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                View rates <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.75} />
              </Link>
            </div>
            <LandingCourts />
            <Link href="/hub?court=BOTH" className="landing-text-link mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
              Book both courts <ArrowRight aria-hidden="true" size={17} strokeWidth={1.75} />
            </Link>
          </div>
        </section>

        <section id="visit" aria-labelledby="visit-title" className="scroll-mt-28 bg-paper-50">
          <div className="mx-auto grid max-w-7xl items-center gap-5 px-5 py-8 sm:px-8 sm:py-10 md:grid-cols-2 md:gap-8 lg:px-10">
            <div>
              <h2 id="visit-title" className="font-display text-2xl leading-tight tracking-tight sm:text-3xl">
                Plan your visit
              </h2>
              <p className="mt-1 text-sm text-slate-600">{VENUE_CONFIG.locationLabel}</p>
            </div>
            <p className="text-sm leading-relaxed">
              <span className="block font-semibold">{VENUE_CONFIG.operatingHours}</span>
              <span className="block text-slate-600">{VENUE_CONFIG.facilityType} in {VENUE_CONFIG.slotDurationHours}-hour blocks</span>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter reserveChatSpace />
    </div>
  );
}
