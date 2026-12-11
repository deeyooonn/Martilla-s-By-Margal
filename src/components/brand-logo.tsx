import Image from "next/image";
import Link from "next/link";

export function BrandLogo({
  href = "/",
  inverted = false,
  size = "md",
}: {
  href?: string;
  inverted?: boolean;
  size?: "sm" | "md";
}) {
  return (
    <Link
      href={href}
      className={`inline-flex shrink-0 rounded-control ${inverted ? "bg-white" : "dark:bg-white"}`}
      aria-label="Martila's Pickleball Court by Margal home"
    >
      <Image
        src="/images/brand/martilas-logo.png"
        alt=""
        width={960}
        height={640}
        className={`block h-auto ${size === "sm" ? "w-20 sm:w-24" : "w-32 sm:w-[150px]"}`}
      />
    </Link>
  );
}

export function BrandHomeLink() {
  return (
    <Link href="/" aria-label="Martila's home" className="inline-flex min-h-11 w-fit items-center gap-2 font-display text-xl italic text-navy-900">
      <span aria-hidden="true" className="size-2 rounded-full bg-red-600" />
      Martila&apos;s
    </Link>
  );
}

/**
 * Simplified Ball Icon (Section 3.5)
 * Solid red-600 circle with navy-900 dots.
 */
export function BallIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="12" cy="12" r="10" className="fill-red-600" />
      <circle cx="8.5" cy="9" r="1.5" className="fill-brand-navy" />
      <circle cx="14.5" cy="8.5" r="1.5" className="fill-brand-navy" />
      <circle cx="11.5" cy="14" r="1.5" className="fill-brand-navy" />
      <circle cx="16" cy="14.5" r="1.2" className="fill-brand-navy" />
    </svg>
  );
}
