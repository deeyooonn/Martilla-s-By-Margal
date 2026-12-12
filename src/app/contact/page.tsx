import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { publishedContactDetail, VENUE_CONFIG } from "@/config/venue";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact us | Martila's Pickleball Court by Margal" };

export default function ContactPage() {
  const { settings } = readDb();
  const phone = publishedContactDetail(settings.phone);
  const email = publishedContactDetail(settings.email);
  const address = publishedContactDetail(settings.address);

  return (
    <div className="venue-canvas flex min-h-screen flex-col text-navy-900">
      <header className="stitch-header">
        <div className="flex items-center justify-between gap-3 py-1.5 pl-3 pr-5 sm:pl-4 sm:pr-8">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/hub" className="outline-action">Booking hub</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8 sm:py-16">
        <h1 className="font-display text-5xl tracking-tight sm:text-6xl">Contact us</h1>
        <p className="mt-4 text-slate-600">For court and booking enquiries, visit {VENUE_CONFIG.shortName} at {VENUE_CONFIG.locationLabel}.</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <section className="surface-panel p-5 sm:p-7">
            <h2 className="font-display text-2xl">Visit the courts</h2>
            <address className="mt-4 text-sm not-italic leading-relaxed">
              {VENUE_CONFIG.locationLabel}
              {address && <span className="block text-slate-600">{address}</span>}
            </address>
            <p className="mt-2 text-sm text-slate-600">{VENUE_CONFIG.operatingHours}</p>
          </section>
          <section className="surface-panel p-5 sm:p-7">
            <h2 className="font-display text-2xl">Phone &amp; email</h2>
            {phone && <a className="mt-2 flex min-h-11 w-fit items-center text-blue-700 underline" href={`tel:${phone.replace(/[^+0-9]/g, "")}`}>{phone}</a>}
            {email && <a className="mt-2 flex min-h-11 w-fit max-w-full items-center break-all text-blue-700 underline" href={`mailto:${email}`}>{email}</a>}
            {!phone && !email && <p className="mt-4 text-sm leading-relaxed text-slate-600">Direct contact details will appear here once confirmed. For opening hours and booking help, use the court assistant.</p>}
          </section>
        </div>
      </main>
      <SiteFooter reserveChatSpace />
    </div>
  );
}
