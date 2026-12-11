"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { HubShell } from "@/components/hub-shell";
import { VENUE_CONFIG } from "@/config/venue";
import type { BookingRecord } from "@/data/mock-schedule";

export default function BookingConfirmationPage() {
  const params = useParams<{ reference: string }>();
  const refCode = decodeURIComponent(params.reference || "MRT-2026-0419");

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`/api/bookings/${encodeURIComponent(refCode)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { booking?: BookingRecord } | null) => {
        if (!active) return;
        if (data?.booking) {
          setBooking(data.booking);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refCode]);

  const displayBooking: BookingRecord = booking ?? {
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
  };

  const courtLabel =
    displayBooking.court === "BOTH"
      ? "MARTA + NILA (Both courts)"
      : `${displayBooking.court} (${VENUE_CONFIG.courts[displayBooking.court].secondaryLabel})`;

  const isNila = displayBooking.court === "NILA";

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

        <article className="bg-surface border border-concrete-200 rounded-lg shadow-sm overflow-hidden">
          <div className="bg-ball-dots px-6 md:px-8 py-6 border-b border-concrete-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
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
                  {displayBooking.reference}
                </p>
              </div>
            </div>

            <span
              className={`rounded-md px-3.5 py-1 text-xs font-medium ${
                displayBooking.status === "Confirmed"
                  ? "bg-success-50 text-success-900 border border-success-900/20"
                  : displayBooking.status === "Pending Verification"
                  ? "bg-held-bg text-ink-900 border border-rally-400/50"
                  : "bg-error-50 text-red-600 border border-red-600/20"
              }`}
            >
              {loading ? "Loading..." : displayBooking.status}
            </span>
          </div>

          <div className="p-6 md:p-8 flex flex-col gap-6">
            <div className="rounded-md bg-success-50 text-success-900 border border-success-900/15 px-4 py-3 flex items-center gap-2.5 text-sm">
              <HeartHandshake className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>
                You&apos;re in! Your booking is confirmed. Reference:{" "}
                <strong className="font-mono">{displayBooking.reference}</strong>
              </span>
            </div>

            <h1 className="font-display text-3xl text-navy-900">
              Thank you, your court is reserved.
            </h1>

            <dl className="divide-y divide-concrete-200 border-y border-concrete-200 text-sm">
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-600">Player</dt>
                <dd className="font-medium text-navy-900">
                  {displayBooking.playerName}
                </dd>
              </div>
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
                  {displayBooking.dateLabel} · {displayBooking.timeLabel}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-600">Venue</dt>
                <dd className="text-navy-900">{VENUE_CONFIG.locationLabel}</dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-600">Downpayment</dt>
                <dd className="text-slate-600">{displayBooking.amountLabel}</dd>
              </div>
            </dl>

            <p className="text-xs text-slate-600">{VENUE_CONFIG.policyStatement}</p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/hub"
                className="inline-flex items-center justify-center rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink font-medium text-sm px-5 py-2.5 min-h-[44px] active:scale-[0.97] transition-all"
              >
                Book another slot
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md border border-blue-700/25 bg-blue-700/10 text-blue-700 hover:bg-blue-700/20 font-medium text-sm px-5 py-2.5 min-h-[44px] transition-colors"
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
