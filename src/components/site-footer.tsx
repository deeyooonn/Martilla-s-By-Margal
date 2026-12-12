import Link from "next/link";

export function SiteFooter({ reserveChatSpace = false }: { reserveChatSpace?: boolean }) {
  return (
    <footer className="stitch-footer border-t border-concrete-200/70">
      <nav aria-label="Footer links" className={`mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 px-4 py-1 sm:px-8 ${reserveChatSpace ? "pr-20 sm:pr-52" : ""}`}>
        {[
          ["/contact", "Contact us"],
          ["/admin/login", "Staff sign in"],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="inline-flex min-h-11 items-center text-sm text-slate-600 underline-offset-4 hover:text-blue-700 hover:underline">
            {label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
