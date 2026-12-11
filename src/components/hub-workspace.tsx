"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useShouldReduceMotion, useTempoTransition } from "@animate-ui/react/utils/motion";
import { Search, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { VENUE_CONFIG, type CourtId } from "@/config/venue";
import {
  type BookingRecord,
  type ScheduleSlot,
} from "@/data/mock-schedule";
import type { PublicBooking } from "@/lib/public-booking";
import { HubShell, type HubView } from "@/components/hub-shell";
import { TwoPaddleSwitcher } from "@/components/two-paddle-switcher";
import { formatVenueDay, getBlockPhase, getVenueDays } from "@/lib/venue-time";

export function HubWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduceMotion = useShouldReduceMotion();
  const viewTransition = useTempoTransition({ duration: 0.18, ease: [0.2, 0, 0, 1] });
  const sheetTransition = useTempoTransition({ duration: reduceMotion ? 0 : 0.24, ease: [0.2, 0, 0, 1] });

  const initialViewParam = searchParams.get("view");
  const initialCourtParam = searchParams.get("court");

  const [view, setView] = useState<HubView>(
    initialViewParam === "rates" || initialViewParam === "lookup"
      ? initialViewParam
      : "schedule"
  );
  const [selectedCourt, setSelectedCourt] = useState<CourtId>(
    initialCourtParam === "MARTA" ||
      initialCourtParam === "NILA" ||
      initialCourtParam === "BOTH"
      ? initialCourtParam
      : "BOTH"
  );
  const [now, setNow] = useState<Date | null>(null);
  const [dayChoice, setSelectedDay] = useState("");
  const days = now ? getVenueDays(now) : [];
  const selectedDay = days.includes(dayChoice) ? dayChoice : days[0];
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
    if (initialViewParam === "rates" || initialViewParam === "lookup") {
      setView(initialViewParam);
    } else if (initialViewParam === null) {
      setView("schedule");
    }
  }, [initialViewParam]);

  const showMarta = selectedCourt === "MARTA" || selectedCourt === "BOTH";
  const showNila = selectedCourt === "NILA" || selectedCourt === "BOTH";

  useEffect(() => {
    if (activeSlot) closeBookingButton.current?.focus();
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
    <HubShell activeView={view} onSelectView={setView}>
      <AnimatePresence initial={false}>
        <motion.div
          key={view}
          initial={reduceMotion ? false : { opacity: 0.55, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={viewTransition}
        >
      {view === "schedule" && (
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h1 className="font-display text-[26px] md:text-[30px] leading-[1.1] text-navy-900">
                Schedule &amp; availability
              </h1>
              <p className="mt-1 text-sm text-slate-600">Demo schedule. You can try a booking without making a payment.</p>
            </div>

            <TwoPaddleSwitcher value={selectedCourt} onChange={setSelectedCourt} compact showButtons={false} />
          </div>

          {/* 7-Day Week Selector */}
          <div className="surface-panel p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600">
                Select a day (7-day window)
              </span>
              <span className="font-body text-xs text-navy-900">
                {selectedDay ? formatVenueDay(selectedDay) : ""}
                {dayBlocked ? " · Blocked" : ""}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {days.map((day) => {
                const active = selectedDay === day;
                const label = formatVenueDay(day);
                const [dow, monthDay] = label.split(", ");
                const num = monthDay?.split(" ")[1] ?? "";
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    aria-label={label}
                    aria-pressed={active}
                    className="outline-action flex-col gap-0.5 px-1 py-1.5 text-xs"
                  >
                    <span className="text-xs font-medium">{dow}</span>
                    <span className="font-body text-xs">{num}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side-by-Side Schedule Table */}
          <div className="bg-surface border border-concrete-200 rounded-card overflow-hidden flex flex-col" aria-busy={!currentSchedule}>
            <div className="px-4 py-2.5 border-b border-concrete-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-[19px] text-navy-900">
                  8 two-hour blocks (8 AM–12 AM)
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {(["Available", "Ongoing", "Booked", "Unavailable"] as const).map((status) => (
                    <SlotBadge key={status} status={status} />
                  ))}
                </div>
              </div>
              <span className="text-xs text-slate-600">
                Select an available slot
              </span>
            </div>

            {!currentSchedule ? (
              <p role="status" className="px-4 py-8 text-sm text-slate-600">Checking availability…</p>
            ) : currentSchedule.failed ? (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
                <p role="alert" className="text-sm text-slate-600">Couldn’t load the schedule. Try again in a moment.</p>
                <button type="button" className="text-action" onClick={() => {
                  setSchedule(null);
                  setScheduleAttempt((value) => value + 1);
                }}>Retry schedule</button>
              </div>
            ) : (
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Court availability by time">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-concrete-200 bg-paper-50">
                    <th className="py-2 px-4 font-accent italic uppercase tracking-wider text-xs text-slate-600">
                      Time
                    </th>
                    {showMarta && (
                      <th className="py-2 px-4 text-center font-accent italic uppercase tracking-wider text-xs text-blue-700">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full bg-blue-700"
                            aria-hidden="true"
                          />
                          MARTA (Court 1)
                        </span>
                      </th>
                    )}
                    {showNila && (
                      <th className="py-3 px-4 text-center font-accent italic uppercase tracking-wider text-xs text-red-600 dark:text-red-400">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full bg-red-600"
                            aria-hidden="true"
                          />
                          NILA (Court 2)
                        </span>
                      </th>
                    )}
                    {selectedCourt === "BOTH" && (
                      <th className="py-3 px-4 text-center font-accent italic uppercase tracking-wider text-xs text-navy-900">
                        Book Both
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-concrete-200">
                  {VENUE_CONFIG.timeBlocks.map((timeLabel) => {
                    const martaSlot = slots.find(
                      (s) => s.court === "MARTA" && s.timeLabel === timeLabel
                    );
                    const nilaSlot = slots.find(
                      (s) => s.court === "NILA" && s.timeLabel === timeLabel
                    );
                    const phase = now && selectedDay ? getBlockPhase(selectedDay, timeLabel, now) : "future";
                    const martaStatus = getDisplayStatus(martaSlot?.status, phase);
                    const nilaStatus = getDisplayStatus(nilaSlot?.status, phase);
                    const bothAvailable = martaStatus === "Available" && nilaStatus === "Available";

                    return (
                      <tr
                        key={timeLabel}
                        className="hover:bg-paper-50/70 transition-colors"
                      >
                        <td className="py-2 lg:py-2 px-4 font-body text-xs text-navy-900 tabular-nums whitespace-nowrap">
                          {timeLabel}
                        </td>

                        {showMarta && (
                          <td className="py-2 lg:py-2 px-4 text-center">
                            <SlotCell
                              status={martaStatus}
                              variant="marta"
                              onSelect={() =>
                                handleOpenBooking(timeLabel, "MARTA")
                              }
                            />
                          </td>
                        )}

                        {showNila && (
                          <td className="py-2 lg:py-2 px-4 text-center">
                            <SlotCell
                              status={nilaStatus}
                              variant="nila"
                              onSelect={() =>
                                handleOpenBooking(timeLabel, "NILA")
                              }
                            />
                          </td>
                        )}

                        {selectedCourt === "BOTH" && (
                          <td className="py-2 lg:py-2 px-4 text-center">
                            {bothAvailable ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenBooking(timeLabel, "BOTH")
                                }
                                className="outline-action min-h-10 text-xs"
                              >
                                Book both
                              </button>
                            ) : (
                              <span className="inline-flex items-center rounded-md bg-concrete-200/55 text-slate-600 border border-concrete-200 px-3 py-0.5 text-xs">
                                Unavailable
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            )}

            <p className="text-xs text-slate-600 px-6 py-4 border-t border-concrete-200">
              {VENUE_CONFIG.policyStatement}
            </p>
          </div>
        </div>
      )}

      {view === "rates" && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <span className="font-body text-xs text-slate-600">
              COURTS &amp; RATES
            </span>
            <h1 className="font-display text-[26px] md:text-[34px] text-navy-900">
              MARTA, NILA, and session rates
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="surface-panel p-6 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center rounded-md bg-blue-700/10 text-blue-700 border border-blue-700/20 px-3 py-1">
                  <span className="font-accent italic font-bold uppercase text-xs tracking-wider">
                    MARTA
                  </span>
                </span>
                <span className="text-xs text-slate-600">Court 1</span>
              </div>
              <p className="text-sm text-slate-600">
                Covered regulation pickleball court, bookable in fixed 2-hour blocks.
              </p>
            </div>

            <div className="surface-panel p-6 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center rounded-md bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/20 px-3 py-1">
                  <span className="font-accent italic font-bold uppercase text-xs tracking-wider">
                    NILA
                  </span>
                </span>
                <span className="text-xs text-slate-600">Court 2</span>
              </div>
              <p className="text-sm text-slate-600">
                Side-by-side covered court, bookable individually or combined with MARTA.
              </p>
            </div>
          </div>

          <div className="surface-panel p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-[22px] text-navy-900">
                Court rates (PHP)
              </h2>
              <span className="rounded-full border border-concrete-200 px-3 py-1 text-xs text-slate-600">
                Rates TBD · PLACEHOLDER
              </span>
            </div>
            <dl className="divide-y divide-concrete-200 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-navy-900">MARTA (Court 1), 2 hours</dt>
                <dd className="font-body text-xs text-slate-600">
                  {rates.martaPerBlock}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-navy-900">NILA (Court 2), 2 hours</dt>
                <dd className="font-body text-xs text-slate-600">
                  {rates.nilaPerBlock}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-navy-900">Both courts (MARTA + NILA)</dt>
                <dd className="text-xs text-slate-600">
                  {rates.bothCourtsPerBlock}
                </dd>
              </div>
            </dl>
            <div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCourt("BOTH");
                  setView("schedule");
                }}
                className="primary-action"
              >
                Book both courts
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "lookup" && (
        <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
          <div className="border-b border-concrete-200 pb-4">
            <span className="font-body text-xs text-slate-600">
              NO ACCOUNT REQUIRED
            </span>
            <h1 className="font-display text-[26px] md:text-[36px] text-navy-900 mt-1">
              Find My Booking
            </h1>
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
                placeholder="e.g. MRT-2026-0419 or 0917 412 8890"
                className="flex-1 rounded-md border border-concrete-200 bg-paper-50 px-3.5 py-2.5 min-h-[44px] text-sm text-ink-900"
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
            <p className="text-xs leading-relaxed text-slate-600">Enter your full booking reference or the mobile number used to book.</p>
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
                      {activeSlot.court === "BOTH"
                        ? rates.bothCourtsPerBlock
                        : activeSlot.court === "MARTA"
                          ? rates.martaPerBlock
                          : rates.nilaPerBlock}
                    </dd>
                  </div>
                </dl>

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

function getDisplayStatus(
  status: ScheduleSlot["status"] | undefined,
  phase: ReturnType<typeof getBlockPhase>,
) {
  if (phase === "past" || !status || status === "Unavailable") return "Unavailable";
  if (phase === "current") return status === "Available" ? "Unavailable" : "Ongoing";
  return status === "Held" ? "Booked" : status;
}

function SlotCell({
  status,
  variant,
  onSelect,
}: {
  status: ReturnType<typeof getDisplayStatus>;
  variant: "marta" | "nila";
  onSelect: () => void;
}) {
  if (status === "Available") {
    const cls =
      variant === "marta"
        ? "border-blue-700/25 text-blue-700"
        : "border-red-600/25 text-red-600 dark:text-red-400 hover:border-red-600/40 hover:bg-red-600/5 hover:text-red-600 dark:hover:text-red-400";

    return (
      <button
        type="button"
        onClick={onSelect}
        className={`outline-action min-h-10 text-xs ${cls}`}
      >
        Available
      </button>
    );
  }

  return <SlotBadge status={status} />;
}

const slotBadgeStyle = {
  Available: "border-blue-700/20 text-blue-700",
  Ongoing: "border-rally-400/30 bg-held-bg text-ink-900",
  Booked: "border-transparent bg-brand-navy text-white",
  Unavailable: "border-concrete-200 bg-paper-50 text-slate-600",
};

function SlotBadge({ status }: { status: keyof typeof slotBadgeStyle }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-control border px-2 py-0.5 text-xs font-medium ${slotBadgeStyle[status]}`}>
      <span aria-hidden="true" className="size-1 shrink-0 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
