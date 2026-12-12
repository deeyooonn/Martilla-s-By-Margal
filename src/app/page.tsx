import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, LayoutGrid, Search } from "lucide-react";
import { LandingCursorGlow } from "@/components/landing-cursor-glow";
import { VenueShowcase } from "@/components/venue-showcase";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LandingScrollMotion } from "@/components/landing-scroll-motion";
import { VENUE_CONFIG } from "@/config/venue";

const bookingLinks = [
  { href: "/hub", label: "Schedule & Calendar", icon: Calendar },
  { href: "/hub?view=rates", label: "Courts & Rates", icon: LayoutGrid },
  { href: "/hub?view=lookup", label: "Find My Booking", icon: Search },
];

export default function LandingPage() {
  return (
    <div className="venue-canvas landing-canvas isolate min-h-screen text-navy-900">
      <LandingScrollMotion />
      <LandingCursorGlow />

      <SiteHeader action={<Link href="/hub" className="outline-action">Booking hub</Link>} />

      <main>
        <section aria-labelledby="landing-title" className="mx-auto grid max-w-7xl items-center gap-7 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:py-16">
          <div className="max-w-lg">
            <h1 id="landing-title" className="hero-reveal font-display text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.98] tracking-[-0.045em]">
              Play. <em className="text-red-600 dark:text-red-400">Rally.</em> Connect.
            </h1>
            <p className="hero-reveal mt-5 text-base font-medium">Two covered pickleball courts at {VENUE_CONFIG.locationLabel}</p>
            <p className="hero-reveal mt-1 text-sm text-slate-600">{VENUE_CONFIG.operatingHours}</p>
            <nav aria-label="Booking options" className="mt-6 grid gap-2 sm:grid-cols-3">
              {bookingLinks.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="outline-action justify-start bg-surface px-3 text-left sm:flex-col sm:justify-center sm:py-3 sm:text-center">
                  <Icon aria-hidden="true" size={17} strokeWidth={1.75} className="shrink-0 text-blue-700" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <Image
            src="/images/courts/court-night-fence.jpg"
            alt="MARTA viewed through the court fence at night"
            width={1536}
            height={2048}
            sizes="(min-width: 1024px) 52vw, 100vw"
            priority
            className="landing-hero-photo aspect-[3/2] w-full rounded-card object-cover object-[center_53%]"
          />
        </section>

        <VenueShowcase />

        <section id="visit" aria-labelledby="visit-title" className="scroll-mt-28 px-5 py-9 sm:px-8 sm:py-12 lg:py-14 2xl:px-12">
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
            <Link href="/contact" className="landing-text-link mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
              Contact us <ArrowRight aria-hidden="true" size={17} strokeWidth={1.75} />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter reserveChatSpace />
    </div>
  );
}
