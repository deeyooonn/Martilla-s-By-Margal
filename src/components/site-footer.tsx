import Link from "next/link";
import { VENUE_CONFIG } from "@/config/venue";

export function SiteFooter({ reserveChatSpace = false, landing = false }: { reserveChatSpace?: boolean; landing?: boolean }) {
  const layout = landing
    ? "flex flex-col items-start gap-1 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8 2xl:pl-12 2xl:pr-12"
    : "mx-auto flex max-w-6xl flex-col items-start gap-1 px-5 py-3 sm:px-8";
  const chatSpace = reserveChatSpace ? (landing ? "pb-14 lg:pb-0" : "pb-14") : "";

  return (
    <footer className={`stitch-footer border-t border-concrete-200 text-navy-900 ${chatSpace}`}>
      <div className={`${layout} ${landing && reserveChatSpace ? "lg:pr-52 2xl:pr-52" : ""}`}>
        {landing && <p className="text-sm font-semibold">{VENUE_CONFIG.brandName}</p>}
        <nav aria-label="Footer links" className="flex flex-wrap items-center gap-x-5 text-sm text-slate-600 sm:gap-x-7">
          {[
            ["/hub", "Booking hub"],
            ["/hub?view=rates", "Courts & rates"],
            ["/policies", "Booking policies"],
            ["/admin/login", "Staff sign in"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-navy-900 hover:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
