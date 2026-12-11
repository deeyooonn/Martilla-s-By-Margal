"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { HubShell } from "@/components/hub-shell";
import { VENUE_CONFIG } from "@/config/venue";
import { INITIAL_BOOKINGS, type BookingRecord } from "@/data/mock-schedule";

const STORAGE_KEY = "martilas_demo_bookings";

export default function BookingConfirmationPage() {
  const params = useParams<{ reference: string }>();
  const refCode = decodeURIComponent(params.reference || "MRT-2026-0419");

  const [booking, setBooking] = useState<BookingRecord>(() => {
    const found = INITIAL_BOOKINGS.find(
      (b) => b.reference.toLowerCase() === refCode.toLowerCase()
    );
    return (
      found ?? {
        reference: refCode,
        court: "MARTA",
        dateLabel: "Sat, Mar 14",
        timeLabel: "2:00 PM to 4:00 PM",
        playerName: "Guest Player",
        phone: "0917 123 4567",
        status: "Confirmed",
        paymentMethod: "GCash",
        amountLabel: "TBD (GCash / Maya / Card)",
        createdAt: "Today",
      }
    );
  });

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as BookingRecord[];
        const match = parsed.find(
          (b) => b.reference.toLowerCase() === refCode.toLowerCase()
        );
        if (match) setBooking(match);
      }
    } catch {
      // Ignore storage errors
    }
  }, [refCode]);

  const courtLabel =
    booking.court === "BOTH"
      ? "MARTA + NILA (Both courts)"
      : `${booking.court} (${VENUE_CONFIG.courts[booking.court].secondaryLabel})`;

  const isNila = booking.court === "NILA";

  return (
    <HubShell activeView="lookup">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <div>
          <Link
            href="/hub"
            className="inline-flex items-center gap-1.5 text-sm text-blue-700 hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>Back to Booking Hub</span>
          </Link>
        </div>

        <article className="bg-white border border-concrete-200 rounded-[var(--radius-card)] overflow-hidden">
          {/* Subtle ball-dot texture header (Section 6.3) */}
          <div className="bg-ball-dots px-6 md:px-8 py-6 border-b border-concrete-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {/* One-time check-mark draw (400ms ease-out, no confetti) */}
              <div
                className="w-11 h-11 rounded-full bg-success-50 text-success-900 border border-success-900/20 flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.path
                    d="M5 13l4 4L19 7"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs text-slate-600">Booking reference</p>
                <p className="font-mono text-base font-medium text-navy-900">
                  {booking.reference}
                </p>
              </div>
            </div>

            <span
              className={`rounded-[var(--radius-control)] px-3.5 py-1 text-xs font-medium ${
                booking.status === "Confirmed"
                  ? "bg-success-50 text-success-900 border border-success-900/20"
                  : booking.status === "Pending Verification"
                  ? "bg-held-bg text-ink-900 border border-rally-400/50"
                  : "bg-error-50 text-red-600 border border-red-600/20"
              }`}
            >
              {booking.status}
            </span>
          </div>

          <div className="p-6 md:p-8 flex flex-col gap-6">
            <div className="rounded-[var(--radius-control)] bg-success-50 text-success-900 border border-success-900/15 px-4 py-3 flex items-center gap-2.5 text-sm">
              <HeartHandshake className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>
                You&apos;re in! Your booking is confirmed. Reference:{" "}
                <strong className="font-mono">{booking.reference}</strong>
              </span>
            </div>

            <h1 className="font-display text-3xl text-navy-900">
              See you on the court, {booking.playerName}.
            </h1>

            <dl className="divide-y divide-concrete-200 border-y border-concrete-200 text-sm">
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-600">Court</dt>
                <dd
                  className={`font-accent italic font-bold uppercase tracking-wider text-base ${
                    isNila ? "text-red-600" : "text-blue-700"
                  }`}
                >
                  {courtLabel}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-600">Date &amp; time</dt>
                <dd className="font-medium text-navy-900 tabular-nums">
                  {booking.dateLabel} · {booking.timeLabel}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-600">Venue</dt>
                <dd className="text-navy-900">{VENUE_CONFIG.locationLabel}</dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-600">Downpayment</dt>
                <dd className="text-slate-600">{booking.amountLabel}</dd>
              </div>
            </dl>

            <p className="text-xs text-slate-600">{VENUE_CONFIG.policyStatement}</p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/hub"
                className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-rally-400 text-ink-900 font-medium text-sm px-5 py-2.5 min-h-[44px] hover:brightness-95 active:scale-[0.97] transition-all"
              >
                Book another slot
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-navy-900 text-navy-900 font-medium text-sm px-5 py-2.5 min-h-[44px] hover:bg-navy-900/5 transition-colors"
              >
                Back to home
              </Link>
            </div>
          </div>
        </article>
      </div>
    </HubShell>
  );
}
