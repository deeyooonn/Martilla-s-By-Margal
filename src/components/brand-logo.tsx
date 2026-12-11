import React from "react";
import Link from "next/link";

/**
 * PLACEHOLDER LOGO (brand_book_v1_2.md Section 3.5)
 * Temporary type-based placeholder until official SVG logo files arrive:
 * - Header: "Martila's" in Fraunces italic with a small solid red-600 circle before it.
 * - Never use raw wall/banner photos as the header logo.
 */
export function BrandLogo({
  href = "/",
  inverted = false,
  size = "md",
}: {
  href?: string;
  inverted?: boolean;
  size?: "sm" | "md";
}) {
  const dotSize = size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5";
  const textSize = size === "sm" ? "text-lg" : "text-[22px]";
  const textColor = inverted ? "text-white" : "text-navy-900";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-[var(--radius-control)] focus-visible:outline-none"
      aria-label="Martila's Pickleball Court by Margal home"
    >
      {/* PLACEHOLDER LOGO ball icon */}
      <span
        className={`${dotSize} rounded-full bg-red-600 shrink-0 inline-block`}
        aria-hidden="true"
      />
      <span
        className={`font-display italic font-medium leading-none ${textSize} ${textColor}`}
      >
        Martila&apos;s
      </span>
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
      <circle cx="12" cy="12" r="10" fill="#C10213" />
      <circle cx="8.5" cy="9" r="1.5" fill="#021B4E" />
      <circle cx="14.5" cy="8.5" r="1.5" fill="#021B4E" />
      <circle cx="11.5" cy="14" r="1.5" fill="#021B4E" />
      <circle cx="16" cy="14.5" r="1.2" fill="#021B4E" />
    </svg>
  );
}
