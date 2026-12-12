import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteFooter } from "@/components/site-footer";
import { LandingScrollMotion } from "@/components/landing-scroll-motion";
import { VENUE_CONFIG } from "@/config/venue";

export default function LandingPage() {
  return (
    <div className="venue-canvas min-h-screen text-navy-900">
      <LandingScrollMotion />

      <header className="stitch-header sticky top-0 z-30">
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
        <section aria-labelledby="landing-title" className="mx-auto grid max-w-7xl items-center gap-7 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:py-16">
          <div className="max-w-lg">
            <h1 id="landing-title" className="hero-reveal font-display text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.98] tracking-[-0.045em]">
              Play. <em className="text-red-600 dark:text-red-400">Rally.</em> Connect.
            </h1>
            <p className="hero-reveal mt-5 text-base font-medium">Two covered courts at {VENUE_CONFIG.locationLabel}</p>
            <p className="hero-reveal mt-1 text-sm text-slate-600">{VENUE_CONFIG.operatingHours}</p>
            <Link href="/hub" className="primary-action mt-6">
              See schedule <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
          <Image
            src="/images/courts/court-night-fence.jpg"
            alt="MARTA viewed through the court fence at night"
            width={1536}
            height={2048}
            sizes="(min-width: 1024px) 52vw, 100vw"
            priority
            className="aspect-[3/2] w-full rounded-card object-cover object-[center_53%]"
          />
        </section>

        <section id="courts" aria-labelledby="courts-title" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
          <h2 id="courts-title" className="reveal-on-scroll mb-6 font-display text-4xl tracking-tight">The courts</h2>
          <div className="grid gap-7 sm:grid-cols-2">
            {Object.values(VENUE_CONFIG.courts).map((court) => (
              <figure key={court.id}>
                <Image src={court.wallImage} alt={court.wallImageAlt} width={960} height={640}
                  sizes="(min-width: 640px) 50vw, 100vw" className="aspect-[3/2] w-full rounded-card object-cover" />
                <figcaption className="mt-3 flex items-baseline gap-3">
                  <span className={`font-accent text-3xl font-bold italic ${court.id === "MARTA" ? "text-blue-700" : "text-red-600 dark:text-red-400"}`}>{court.name}</span>
                  <span className="text-sm text-slate-600">{court.secondaryLabel}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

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
