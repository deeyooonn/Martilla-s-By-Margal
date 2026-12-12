"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useShouldReduceMotion, useTempoTransition } from "@animate-ui/react/utils/motion";
import { Search, X, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { VENUE_CONFIG, type CourtId } from "@/config/venue";
import {
  type BookingRecord,
  type ScheduleSlot,
} from "@/data/mock-schedule";
import type { PublicBooking } from "@/lib/public-booking";
import { HubShell, type HubView } from "@/components/hub-shell";
import { CourtSchedule } from "@/components/court-schedule";
import { formatVenueDay, getVenueDate } from "@/lib/venue-time";

export function HubWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduceMotion = useShouldReduceMotion();
  const viewTransition = useTempoTransition({ duration: 0.18, ease: [0.2, 0, 0, 1] });
  const sheetTransition = useTempoTransition({ duration: reduceMotion ? 0 : 0.24, ease: [0.2, 0, 0, 1] });

  const viewParam = searchParams.get("view");
  const view: HubView = viewParam === "rates" || viewParam === "lookup" ? viewParam : "schedule";
  const courtParam = searchParams.get("court");
  const selectedCourt: CourtId | null = courtParam === "MARTA" || courtParam === "NILA" || courtParam === "BOTH" ? courtParam : null;

  function viewHref(nextView: HubView, court: CourtId | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextView === "schedule") params.delete("view");
    else params.set("view", nextView);
    if (!court) params.delete("court");
    else params.set("court", court);
    const query = params.toString();
    return query ? "/hub?" + query : "/hub";
  }
  const [now, setNow] = useState<Date | null>(null);
  const [dayChoice, setSelectedDay] = useState("");
  const today = now ? getVenueDate(now) : "";
  const selectedDay = dayChoice || today;
  const [schedule, setSchedule] = useState<{
    date: string;
    slots: ScheduleSlot[];
    blocked: boolean;
    failed?: boolean;
  } | null>(null);
  const [scheduleAttempt, setScheduleAttempt] = useState(0);
  const currentSchedule = schedule?.date === selectedDay ? schedule : null;
  const dayBlocked = currentSchedule?.blocked ?? false;
  const slots = currentSchedule?.slots ?? [];
  const displayRate = (value: string) => value.startsWith("Rates TBD") ? "To be announced" : value;
  const [rates, setRates] = useState({
    martaPerBlock: VENUE_CONFIG.rates.martaPerBlock,
    nilaPerBlock: VENUE_CONFIG.rates.nilaPerBlock,
    bothCourtsPerBlock: VENUE_CONFIG.rates.bothCourtsPerBlock,
    downpaymentNote: VENUE_CONFIG.rates.downpaymentNote,
  });

  // Slide-over booking sheet state
  const [activeSlot, setActiveSlot] = useState<{
    dateLabel: string;
    timeLabel: string;
    court: CourtId;
  } | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"GCash" | "Maya" | "Card">("GCash");
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const bookingTrigger = useRef<HTMLElement | null>(null);
  const closeBookingButton = useRef<HTMLButtonElement>(null);

  // Lookup state
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupSubmitted, setLookupSubmitted] = useState(false);
  const [lookupResults, setLookupResults] = useState<PublicBooking[]>([]);
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState(false);

  useEffect(() => {
    const updateClock = () => setNow(new Date());
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedDay || view !== "schedule") return;
    const controller = new AbortController();
    let timer: number | undefined;
    const refreshSchedule = () => {
      fetch(`/api/slots?date=${encodeURIComponent(selectedDay)}`, {
        signal: controller.signal,
        cache: "no-store",
      })
        .then(async (response) => {
          if (!response.ok) throw new Error("Could not load the schedule");
          const data = await response.json() as { slots: ScheduleSlot[]; blocked: boolean };
          if (!controller.signal.aborted) {
            setSchedule({ date: selectedDay, slots: data.slots, blocked: data.blocked });
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setSchedule((previous) => previous?.date === selectedDay && !previous.failed
              ? previous
              : { date: selectedDay, slots: [], blocked: false, failed: true });
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) timer = window.setTimeout(refreshSchedule, 15_000);
        });
    };
    refreshSchedule();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [selectedDay, scheduleAttempt, view]);

  useEffect(() => {
    fetch("/api/rates")
      .then((res) => res.ok ? res.json() : null)
      .then((data: { rates?: typeof rates } | null) => {
        if (data?.rates) setRates(data.rates);
      })
      .catch(() => { });
  }, []);


  useEffect(() => {
    if (!activeSlot) return;
    closeBookingButton.current?.focus();
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setActiveSlot(null);
      bookingTrigger.current?.focus();
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [activeSlot]);

  const closeBooking = () => {
    setActiveSlot(null);
    bookingTrigger.current?.focus();
  };

  const handleOpenBooking = (timeLabel: string, court: CourtId) => {
    if (!selectedDay) return;
    bookingTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setActiveSlot({
      dateLabel: selectedDay,
      timeLabel,
      court,
    });
    setFormError(null);
    setPolicyAccepted(false);
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSlot || submitting) return;

    setSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch("/api/bookings/hold", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          court: activeSlot.court,
          dateLabel: activeSlot.dateLabel,
          timeLabel: activeSlot.timeLabel,
          playerName,
          phone,
          paymentMethod,
          policyAccepted,
        }),
      });

      const data = (await res.json()) as {
        booking?: BookingRecord;
        error?: string;
      };

      if (!res.ok || !data.booking) {
        setFormError(data.error || "Unable to complete booking.");
        setSubmitting(false);
        return;
      }

      setActiveSlot(null);
      router.push(`/booking/${data.booking.reference}`);
    } catch {
      setFormError("Network error while reserving your slot. Please try again.");
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupQuery.trim();
    if (!q || searching) return;

    setLookupSubmitted(false);
    setLookupError(false);
    setSearching(true);
    try {
      const res = await fetch(`/api/bookings?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error("Could not look up the booking");
      const data = (await res.json()) as { bookings?: PublicBooking[] };
      setLookupResults(data.bookings ?? []);
    } catch {
      setLookupError(true);
      setLookupResults([]);
    } finally {
      setSearching(false);
      setLookupSubmitted(true);
    }
  };

  return (
    <HubShell activeView={view} onSelectView={(nextView) => router.push(viewHref(nextView, null))}>
      <AnimatePresence initial={false}>
        <motion.div
          key={view}
          initial={reduceMotion ? false : { opacity: 0.55, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={viewTransition}
        >
      {view === "schedule" && (
        <CourtSchedule
          court={selectedCourt}
          onCourtChange={(court) => router.push(viewHref("schedule", court), { scroll: false })}
          date={selectedDay}
          today={today}
          onDateChange={setSelectedDay}
          now={now}
          slots={slots}
          loading={!currentSchedule}
          failed={!!currentSchedule?.failed}
          blocked={dayBlocked}
          onRetry={() => {
            setSchedule(null);
            setScheduleAttempt((value) => value + 1);
          }}
          onBook={handleOpenBooking}
        />
      )}

      {view === "rates" && (
        <div className="flex flex-col gap-6">
          <div className="border-b border-concrete-200 pb-4">
            <h1 className="font-display text-3xl leading-tight text-navy-900 sm:text-4xl">Courts &amp; rates</h1>
            <p className="mt-2 text-sm text-slate-600">Two covered courts at {VENUE_CONFIG.locationLabel}. Each session lasts {VENUE_CONFIG.slotDurationHours} hours.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {Object.values(VENUE_CONFIG.courts).map((court) => (
              <section key={court.id} className="surface-panel p-4">
                <h2 className="flex items-baseline gap-2">
                  <span className={`font-accent text-xl font-bold italic ${court.id === "MARTA" ? "text-blue-700" : "text-red-600 dark:text-red-400"}`}>{court.name}</span>
                  <span className="text-sm text-slate-600">{court.secondaryLabel}</span>
                </h2>
                <p className="mt-2 text-sm text-slate-600">{court.description}</p>
                <Link href={`/hub?court=${court.id}`} className="landing-text-link mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                  See {court.name} schedule <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </section>
            ))}
          </div>

          <div className="surface-panel flex flex-col gap-4 p-4 sm:p-6">
            <h2 className="font-display text-2xl text-navy-900">Session rates</h2>
            <dl className="divide-y divide-concrete-200 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-navy-900">MARTA (Court 1), 2 hours</dt>
                <dd className="font-body text-xs text-slate-600">
                  {displayRate(rates.martaPerBlock)}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-navy-900">NILA (Court 2), 2 hours</dt>
                <dd className="font-body text-xs text-slate-600">
                  {displayRate(rates.nilaPerBlock)}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-navy-900">Both courts (MARTA + NILA)</dt>
                <dd className="text-xs text-slate-600">
                  {displayRate(rates.bothCourtsPerBlock)}
                </dd>
              </div>
            </dl>
            <div>
              <button
                type="button"
                onClick={() => router.push(viewHref("schedule", "BOTH"), { scroll: false })}
                className="outline-action w-full bg-paper-50 sm:w-auto"
              >
                Book both courts
                <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "lookup" && (
        <div className="flex w-full max-w-2xl flex-col gap-6">
          <div className="border-b border-concrete-200 pb-4">
            <h1 className="font-display text-3xl leading-tight text-navy-900 sm:text-4xl">Find my booking</h1>
          </div>

          <form
            onSubmit={handleLookup}
            className="surface-panel p-6 flex flex-col gap-4"
          >
            <label
              htmlFor="booking-lookup"
              className="text-sm font-medium text-navy-900"
            >
              Reference code or mobile number
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="booking-lookup"
                type="text"
                value={lookupQuery}
                disabled={searching}
                required
                onChange={(e) => {
                  setLookupQuery(e.target.value);
                  setLookupSubmitted(false);
                }}
                placeholder="MRT-2026-0419"
                className="min-w-0 flex-1 rounded-md border border-concrete-200 bg-paper-50 px-3.5 py-2.5 min-h-[44px] text-sm text-ink-900"
              />
              <button
                type="submit"
                disabled={searching || !lookupQuery.trim()}
                className="workspace-action"
              >
                <Search className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>{searching ? "Searching..." : "Find booking"}</span>
              </button>
            </div>
          </form>

          {lookupSubmitted && (
            <div className="flex flex-col gap-3">
              {lookupError ? (
                <p role="alert" className="rounded-card border border-concrete-200 bg-surface p-5 text-sm text-slate-600">
                  Couldn’t search for your booking. Try again in a moment.
                </p>
              ) : lookupResults.length === 0 ? (
                <div className="bg-surface border border-concrete-200 rounded-lg p-6 text-sm text-slate-600">
                  No matching booking found. Double-check your reference code or
                  mobile number.
                </div>
              ) : (
                lookupResults.map((b) => (
                  <Link
                    key={b.reference}
                    href={`/booking/${b.reference}`}
                    className="bg-surface border border-concrete-200 hover:border-blue-700 rounded-card p-5 flex flex-wrap items-center justify-between gap-4 transition-colors"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-body text-sm font-medium text-navy-900">
                        {b.reference}
                      </span>
                      <span className="text-sm text-slate-600">
                        {b.court === "BOTH" ? "MARTA + NILA" : b.court} ·{" "}
                        {formatVenueDay(b.dateLabel)} · {b.timeLabel}
                      </span>
                    </div>
                    <span className="text-xs font-medium px-3 py-1 rounded-md bg-blue-700/10 text-blue-700 border border-blue-700/20">
                      {b.status}
                    </span>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      )}
        </motion.div>
      </AnimatePresence>

      {/* Slide-over Booking Sheet */}
      <AnimatePresence>
        {activeSlot && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              onClick={closeBooking}
              className="fixed inset-0 bg-brand-navy/40"
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-sheet-title"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  closeBooking();
                }
                if (event.key !== "Tab") return;

                const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)");
                const first = controls[0];
                const last = controls[controls.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                  event.preventDefault();
                  last?.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                  event.preventDefault();
                  first?.focus();
                }
              }}
              initial={reduceMotion ? false : { x: "100%" }}
              animate={{ x: 0 }}
              exit={reduceMotion ? undefined : { x: "100%" }}
              transition={sheetTransition}
              className="relative z-10 w-full max-w-md bg-surface h-full overflow-y-auto p-6 flex flex-col justify-between gap-6 border-l border-concrete-200 shadow-xl"
            >
              <div className="flex flex-col gap-5">
                <div className="flex items-start justify-between gap-3 border-b border-concrete-200 pb-4">
                  <div>
                    <p className="text-xs font-medium text-blue-700 uppercase tracking-wider font-accent italic">
                      {activeSlot.court === "BOTH"
                        ? "MARTA + NILA (Both courts)"
                        : `${activeSlot.court} (${VENUE_CONFIG.courts[activeSlot.court].secondaryLabel})`}
                    </p>
                    <h2
                      id="booking-sheet-title"
                      className="font-display text-2xl text-navy-900 mt-1"
                    >
                      Review your booking
                    </h2>
                  </div>
                  <button
                    ref={closeBookingButton}
                    type="button"
                    onClick={closeBooking}
                    aria-label="Close booking review"
                    className="text-action size-11 px-0"
                  >
                    <X className="w-5 h-5 stroke-[1.75]" />
                  </button>
                </div>

                <dl className="divide-y divide-concrete-200 border-y border-concrete-200 text-sm">
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-600">Date</dt>
                    <dd className="font-medium text-navy-900">
                      {formatVenueDay(activeSlot.dateLabel)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-600">Time</dt>
                    <dd className="font-body text-navy-900 tabular-nums">
                      {activeSlot.timeLabel}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-600">Rate</dt>
                    <dd className="font-medium text-slate-600">
                      {displayRate(activeSlot.court === "BOTH"
                        ? rates.bothCourtsPerBlock
                        : activeSlot.court === "MARTA"
                          ? rates.martaPerBlock
                          : rates.nilaPerBlock)}
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-slate-600">Demo booking. No payment collected.</p>

                <form
                  id="guest-booking-form"
                  onSubmit={handleConfirmBooking}
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="guest-name"
                      className="text-sm font-medium text-navy-900"
                    >
                      Your name
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      required
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="e.g. Marco Villanueva"
                      className="rounded-md border border-concrete-200 px-3.5 py-2.5 min-h-[44px] text-sm text-ink-900 bg-paper-50"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="guest-phone"
                      className="text-sm font-medium text-navy-900"
                    >
                      Mobile number
                    </label>
                    <input
                      id="guest-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0917 123 4567"
                      className="rounded-md border border-concrete-200 px-3.5 py-2.5 min-h-[44px] text-sm text-ink-900 bg-paper-50 tabular-nums"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-navy-900">
                      Payment method
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(["GCash", "Maya", "Card"] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          aria-pressed={paymentMethod === method}
                          className="outline-action px-2"
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={policyAccepted}
                      onChange={(e) => setPolicyAccepted(e.target.checked)}
                      className="mt-1 w-4 h-4 rounded border-concrete-200 text-blue-700"
                    />
                    <span className="text-sm text-ink-900">
                      {VENUE_CONFIG.policyAckCheckbox}
                    </span>
                  </label>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-md bg-error-50 border border-red-600/30 text-red-600 dark:text-red-400 px-3.5 py-2.5 text-sm flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}
                </form>
              </div>

              <div className="pt-4 border-t border-concrete-200 flex flex-col gap-3">
                <button
                  type="submit"
                  form="guest-booking-form"
                  disabled={submitting}
                  className="w-full primary-action"
                >
                  <CheckCircle2
                    className="w-4 h-4 stroke-[1.75]"
                    aria-hidden="true"
                  />
                  <span>{submitting ? "Confirming…" : "Confirm demo booking"}</span>
                </button>
                <p className="text-xs text-slate-600 text-center">
                  {VENUE_CONFIG.policyStatement}
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </HubShell>
  );
}
