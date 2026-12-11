"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { ArrowLeft, CircleAlert, Clock3 } from "lucide-react";
import { HubShell } from "@/components/hub-shell";
import { VENUE_CONFIG } from "@/config/venue";
import type { PublicBooking } from "@/lib/public-booking";
import { formatVenueDay } from "@/lib/venue-time";

type BookingResult =
  | { status: "loading" | "missing" | "error" }
  | { status: "ready"; booking: PublicBooking };

export default function BookingConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();
  return <BookingDetails key={reference} reference={reference} />;
}

function BookingDetails({ reference }: { reference: string }) {
  const reduceMotion = useShouldReduceMotion();
  const [result, setResult] = useState<BookingResult>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/bookings/${encodeURIComponent(reference)}`, { signal: controller.signal })
      .then(async (response) => {
        if (response.status === 404) return { status: "missing" } as const;
        if (!response.ok) throw new Error("Unable to fetch the booking");
        const { booking } = (await response.json()) as { booking: PublicBooking };
        return { status: "ready", booking } as const;
      })
      .then((value) => {
        if (!controller.signal.aborted) setResult(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ status: "error" });
      });

    return () => controller.abort();
  }, [reference, attempt]);

  const booking = result.status === "ready" ? result.booking : null;
  const confirmed = booking?.status === "Confirmed";
  const cancelled = booking?.status === "Cancelled";
  const heading = confirmed
    ? "Your demo booking is confirmed."
    : cancelled
      ? "This booking was cancelled."
      : "Payment is pending verification.";

  return (
    <HubShell activeView="lookup">
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <Link href="/hub?view=lookup" className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-blue-700 underline-offset-4 hover:underline">
          <ArrowLeft className="size-4 stroke-[1.75]" aria-hidden="true" />
          Find my booking
        </Link>

        <article className="overflow-hidden rounded-card border border-concrete-200 bg-surface" aria-busy={result.status === "loading"}>
          {booking ? (
            <>
              <header className="flex items-start gap-4 border-b border-concrete-200 bg-paper-50 px-5 py-6 sm:px-8">
                <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${confirmed ? "bg-success-50 text-success-900" : cancelled ? "bg-error-50 text-red-600 dark:text-red-400" : "bg-held-bg text-ink-900"}`} aria-hidden="true">
                  {confirmed ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                      <motion.path d="m5 13 4 4L19 7" initial={reduceMotion ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, ease: "easeOut" }} />
                    </svg>
                  ) : cancelled ? <CircleAlert className="size-5" /> : <Clock3 className="size-5" />}
                </span>
                <div>
                  <p className="text-sm text-slate-600">Booking reference <span className="font-medium text-navy-900">{booking.reference}</span></p>
                  <h1 className="mt-1 font-display text-3xl leading-tight text-navy-900">{heading}</h1>
                </div>
              </header>

              <div className="px-5 py-6 sm:px-8">
                <dl className="divide-y divide-concrete-200 border-y border-concrete-200 text-sm">
                  {[
                    ["Court", booking.court === "BOTH" ? "MARTA + NILA (Both courts)" : `${booking.court} (${VENUE_CONFIG.courts[booking.court].secondaryLabel})`],
                    ["Date & time", `${formatVenueDay(booking.dateLabel)} · ${booking.timeLabel}`],
                    ["Venue", VENUE_CONFIG.locationLabel],
                  ].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[minmax(5rem,0.45fr)_minmax(0,1fr)] items-center gap-3 py-3">
                      <dt className="text-slate-600">{label}</dt>
                      <dd className="text-right font-medium text-navy-900">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">{VENUE_CONFIG.policyStatement}</p>
                <Link href="/hub" className="primary-action mt-6">Book another slot</Link>
              </div>
            </>
          ) : (
            <div className="p-6 sm:p-8">
              <h1 className="font-display text-3xl text-navy-900" role={result.status === "loading" ? "status" : undefined}>
                {result.status === "loading" ? "Looking up your booking…" : result.status === "missing" ? "Booking reference not found" : "Couldn’t load your booking"}
              </h1>
              {result.status === "missing" && <p className="mt-3 text-sm text-slate-600">Double-check your reference code or search again in the Booking Hub.</p>}
              {result.status === "error" && (
                <button type="button" className="outline-action mt-5" onClick={() => {
                  setResult({ status: "loading" });
                  setAttempt((value) => value + 1);
                }}>
                  Try again
                </button>
              )}
            </div>
          )}
        </article>
      </div>
    </HubShell>
  );
}
