import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { VENUE_CONFIG } from "@/config/venue";

export default function PoliciesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-paper-50 text-navy-900">
      <header className="stitch-header flex items-center justify-between gap-3 border-b border-concrete-200 py-1.5 pr-5 pl-3 sm:pr-8 sm:pl-4 2xl:pr-12 2xl:pl-5">
        <BrandLogo size="sm" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/hub" className="outline-action">Booking hub</Link>
        </div>
      </header>
      <main className="w-full flex-1 px-5 py-10 sm:px-8 sm:py-14 2xl:px-12">
        <article className="max-w-2xl">
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">Booking policies</h1>
          <p className="mt-3 text-base text-slate-600">{VENUE_CONFIG.locationLabel}</p>
          <section className="mt-7 border-t border-concrete-200 py-5">
            <h2 className="font-display text-2xl">Court sessions</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">MARTA and NILA are available in {VENUE_CONFIG.slotDurationHours}-hour sessions. Opening hours are {VENUE_CONFIG.operatingHours}.</p>
          </section>
          <section className="border-y border-concrete-200 py-5">
            <h2 className="font-display text-2xl">Payments and refunds</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">The online booking demo does not collect payments.</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{VENUE_CONFIG.policyStatement}</p>
          </section>
          <Link href="/hub" className="primary-action mt-6">Check court availability</Link>
        </article>
      </main>
      <SiteFooter reserveChatSpace landing />
    </div>
  );
}
