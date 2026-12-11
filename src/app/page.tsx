import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calendar, LayoutGrid, Search } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteFooter } from "@/components/site-footer";
import { LandingScrollMotion } from "@/components/landing-scroll-motion";
import { LandingCourts } from "@/components/landing-interactive";
import { VENUE_CONFIG } from "@/config/venue";

const quickActions = [
  { href: "/hub", label: "Schedule & Calendar", icon: Calendar },
  { href: "/hub?view=rates", label: "Courts & Rates", icon: LayoutGrid },
  { href: "/hub?view=lookup", label: "Find My Booking", icon: Search },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper-50 text-navy-900">
      <LandingScrollMotion />

      <header className="stitch-header sticky top-0 z-30 border-b border-concrete-200">
        <div className="flex items-center justify-between gap-3 py-1.5 pr-5 pl-3 sm:pr-8 sm:pl-4 2xl:pr-12 2xl:pl-5">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/hub" className="outline-action">
              Booking hub
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section aria-labelledby="landing-title" className="relative isolate bg-paper-50 px-5 py-8 sm:px-8 sm:py-12 lg:py-14 2xl:px-12">
          <Image
            src={VENUE_CONFIG.courts.MARTA.image}
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            loading="eager"
            className="pointer-events-none -z-10 object-cover opacity-[0.22] dark:opacity-[0.16]"
          />
          <div className="flex flex-col items-center gap-7 sm:gap-8">
            <div className="max-w-4xl text-center">
              <h1
                id="landing-title"
                className="hero-reveal font-display text-[clamp(2.85rem,6.4vw,5.7rem)] leading-[1.06] tracking-[-0.035em] text-balance"
              >
                Play. <em className="italic text-red-600 dark:text-red-400">Rally.</em>{" "}Connect.
              </h1>
              <p className="hero-reveal mt-3 text-sm font-semibold text-navy-900 sm:text-base">
                Two covered courts at {VENUE_CONFIG.locationLabel}
              </p>
              <p className="hero-reveal mt-1 text-sm leading-relaxed text-ink-900 tabular-nums sm:text-base">
                {VENUE_CONFIG.operatingHours}
              </p>
              <div className="hero-reveal mt-5 sm:mt-6">
                <Link href="/hub" className="primary-action">
                  Book a court <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            <div className="grid w-full max-w-4xl gap-4">
              <div className="group/court">
                <Image
                  src="/images/courts/court-night-fence.jpg"
                  alt="The MARTA court and Martila's painted logo seen through the fence at night"
                  width={1536}
                  height={2048}
                  sizes="(min-width: 960px) 896px, 100vw"
                  loading="eager"
                  fetchPriority="high"
                  className="aspect-[4/3] w-full rounded-card border border-concrete-200 object-cover object-[center_53%] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:pointer-fine:group-hover/court:-translate-y-2 sm:aspect-[2/1] lg:aspect-[5/2]"
                />
              </div>
              <nav aria-label="Quick actions" className="grid grid-cols-3 gap-px overflow-hidden rounded-control border border-concrete-200 bg-concrete-200">
                {quickActions.map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} className="group flex min-h-14 items-center justify-center gap-1.5 bg-surface px-1.5 py-2.5 text-center text-xs font-semibold leading-tight text-navy-900 transition-colors hover:bg-action-hover hover:text-blue-700 focus-visible:bg-action-hover focus-visible:outline-offset-[-3px] sm:gap-2.5 sm:px-3 sm:text-sm">
                    <Icon aria-hidden="true" size={17} strokeWidth={1.75} className="hidden shrink-0 text-slate-600 transition-colors group-hover:text-blue-700 group-focus-visible:text-blue-700 sm:block" />
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </section>

        <section id="courts" aria-labelledby="courts-title" className="scroll-mt-24 border-y border-concrete-200 bg-surface">
          <div className="px-5 py-12 sm:px-8 sm:py-16 2xl:px-12">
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

        <section id="visit" aria-labelledby="visit-title" className="scroll-mt-28 bg-paper-50 px-5 py-9 sm:px-8 sm:py-12 lg:py-14 2xl:px-12">
          <div className="mx-auto max-w-lg text-center">
            <h2 id="visit-title" className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">
              Plan your visit
            </h2>
            <p className="mt-2 text-base text-slate-600">{VENUE_CONFIG.locationLabel}</p>
            <dl className="mt-5 divide-y divide-concrete-200 border-y border-concrete-200 text-left sm:mt-6">
              <div className="grid grid-cols-2 items-baseline gap-4 py-3">
                <dt className="text-sm text-slate-600">Opening hours</dt>
                <dd className="text-right text-sm font-semibold">{VENUE_CONFIG.operatingHours}</dd>
              </div>
              <div className="grid grid-cols-2 items-baseline gap-4 py-3">
                <dt className="text-sm text-slate-600">{VENUE_CONFIG.facilityType}</dt>
                <dd className="text-right text-sm font-semibold">{VENUE_CONFIG.slotDurationHours}-hour sessions</dd>
              </div>
            </dl>
            <Link href="/hub" className="landing-text-link mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
              Check court availability <ArrowRight aria-hidden="true" size={17} strokeWidth={1.75} />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter reserveChatSpace landing />
    </div>
  );
}
