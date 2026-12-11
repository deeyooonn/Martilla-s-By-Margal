import Link from "next/link";

export function SiteFooter({ reserveChatSpace = false }: { reserveChatSpace?: boolean }) {
  return (
    <footer className={`stitch-footer border-t border-concrete-200 text-navy-900 ${reserveChatSpace ? "pb-14" : ""}`}>
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-1 px-5 py-3 sm:px-8">
        <nav aria-label="Footer links" className="flex flex-wrap items-center gap-x-5 text-sm text-slate-600 sm:gap-x-7">
          {[
            ["/hub", "Booking hub"],
            ["/hub?view=rates", "Courts & rates"],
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
