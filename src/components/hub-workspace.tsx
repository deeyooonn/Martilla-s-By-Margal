"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Search, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { VENUE_CONFIG, type CourtId } from "@/config/venue";
import {
  buildInitialSchedule,
  SCHEDULE_DAYS,
  type BookingRecord,
  type ScheduleSlot,
} from "@/data/mock-schedule";
import { HubShell, type HubView } from "@/components/hub-shell";

export function HubWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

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
  const [selectedDay, setSelectedDay] = useState<string>(SCHEDULE_DAYS[0]);
  const [slots, setSlots] = useState<ScheduleSlot[]>(() =>
    buildInitialSchedule(VENUE_CONFIG.timeBlocks).filter(
      (s) => s.dateLabel === SCHEDULE_DAYS[0]
    )
  );
  const [dayBlocked, setDayBlocked] = useState(false);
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

  // Lookup state
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupSubmitted, setLookupSubmitted] = useState(false);
  const [lookupResults, setLookupResults] = useState<BookingRecord[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/slots?date=${encodeURIComponent(selectedDay)}`)
      .then((res) => res.json())
      .then((data: { slots?: ScheduleSlot[]; blocked?: boolean }) => {
        if (!active) return;
        if (data.slots) setSlots(data.slots);
        setDayBlocked(Boolean(data.blocked));
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, [selectedDay]);

  useEffect(() => {
    fetch("/api/rates")
      .then((res) => res.json())
      .then((data: { rates?: typeof rates }) => {
        if (data.rates) setRates(data.rates);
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

  const handleOpenBooking = (timeLabel: string, court: CourtId) => {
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
    if (!q) {
      setLookupResults([]);
      setLookupSubmitted(true);
      return;
    }

    setSearching(true);
    try {
      const res = await fetch(`/api/bookings?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as { bookings?: BookingRecord[] };
      setLookupResults(data.bookings ?? []);
    } catch {
      setLookupResults([]);
    } finally {
      setSearching(false);
      setLookupSubmitted(true);
    }
  };

  return (
    <HubShell activeView={view} onSelectView={setView}>
      {view === "schedule" && (
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xs text-blue-700">
                BOOKING HUB · ASIA/MANILA
              </span>
              <h1 className="font-display text-[26px] md:text-[30px] leading-[1.1] text-navy-900">
                Schedule &amp; availability
              </h1>
            </div>

            {/* Stitch Two-Paddle Icons (clickable to filter MARTA / NILA / Both) */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Filter MARTA (Court 1)"
                aria-pressed={selectedCourt === "MARTA"}
                onClick={() =>
                  setSelectedCourt(selectedCourt === "MARTA" ? "BOTH" : "MARTA")
                }
                className={`p-1 rounded transition-opacity cursor-pointer ${
                  selectedCourt === "NILA" ? "opacity-40" : "opacity-100"
                }`}
              >
                <svg className="w-8 h-8" viewBox="0 0 32 32" fill="none">
                  <rect x="7" y="3" width="14" height="17" rx="5" stroke="#0E427A" strokeWidth="1.75" />
                  <path d="M14 20V28" stroke="#0E427A" strokeWidth="1.75" strokeLinecap="round" />
                  <circle cx="11.5" cy="9.5" r="1" fill="#0E427A" />
                  <circle cx="16.5" cy="9.5" r="1" fill="#0E427A" />
                  <circle cx="14" cy="13.5" r="1" fill="#0E427A" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Filter NILA (Court 2)"
                aria-pressed={selectedCourt === "NILA"}
                onClick={() =>
                  setSelectedCourt(selectedCourt === "NILA" ? "BOTH" : "NILA")
                }
                className={`p-1 rounded transition-opacity cursor-pointer ${
                  selectedCourt === "MARTA" ? "opacity-40" : "opacity-100"
                }`}
              >
                <svg className="w-8 h-8" viewBox="0 0 32 32" fill="none">
                  <rect x="11" y="3" width="14" height="17" rx="5" stroke="#C10213" strokeWidth="1.75" />
                  <path d="M18 20V28" stroke="#C10213" strokeWidth="1.75" strokeLinecap="round" />
                  <circle cx="15.5" cy="9.5" r="1" fill="#C10213" />
                  <circle cx="20.5" cy="9.5" r="1" fill="#C10213" />
                  <circle cx="18" cy="13.5" r="1" fill="#C10213" />
                </svg>
              </button>
            </div>
          </div>

          {/* 7-Day Week Selector */}
          <div className="bg-surface border border-concrete-200/70 rounded-lg shadow-sm p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600">
                Select a day (7-day window)
              </span>
              <span className="font-mono text-xs text-navy-900">
                {selectedDay}
                {dayBlocked ? " · Blocked" : ""}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {SCHEDULE_DAYS.map((day) => {
                const active = selectedDay === day;
                const [dow, monthDay] = day.split(", ");
                const num = monthDay?.split(" ")[1] ?? "";
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`rounded-md py-1.5 px-1 min-h-[38px] flex flex-col items-center justify-center transition-all duration-150 active:scale-[0.97] cursor-pointer ${active
                      ? "bg-blue-700/10 text-blue-700 border border-blue-700/35 shadow-sm"
                      : "border border-concrete-200 bg-paper-50 text-navy-900 hover:border-blue-700"
                      }`}
                  >
                    <span className="text-xs font-medium">{dow}</span>
                    <span className="font-mono text-xs">{num}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side-by-Side Schedule Table */}
          <div className="bg-surface border border-concrete-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 border-b border-concrete-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-[19px] text-navy-900">
                  8 two-hour blocks (8 AM–12 AM)
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded-md bg-blue-700/10 text-blue-700 border border-blue-700/20 px-2.5 py-0.5">
                    Available
                  </span>
                  <span className="rounded-md bg-held-bg text-ink-900 border border-rally-400/30 px-2.5 py-0.5">
                    Held
                  </span>
                  <span className="rounded-md bg-[#021B4E] text-white px-2.5 py-0.5">
                    Booked
                  </span>
                  <span className="rounded-md bg-concrete-200/55 text-slate-600 border border-concrete-200 px-2.5 py-0.5">
                    Unavailable
                  </span>
                </div>
              </div>
              <span className="text-xs text-slate-600">
                Tap Available to book
              </span>
            </div>

            <div className="overflow-x-auto">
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
                      <th className="py-3 px-4 text-center font-accent italic uppercase tracking-wider text-xs text-red-600">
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
                    const bothAvailable =
                      martaSlot?.status === "Available" &&
                      nilaSlot?.status === "Available";

                    return (
                      <tr
                        key={timeLabel}
                        className="hover:bg-paper-50/70 transition-colors"
                      >
                        <td className="py-2 lg:py-1 px-4 font-mono text-xs text-navy-900 tabular-nums whitespace-nowrap">
                          {timeLabel}
                        </td>

                        {showMarta && (
                          <td className="py-2 lg:py-1 px-4 text-center">
                            <SlotCell
                              status={martaSlot?.status ?? "Unavailable"}
                              variant="marta"
                              onSelect={() =>
                                handleOpenBooking(timeLabel, "MARTA")
                              }
                            />
                          </td>
                        )}

                        {showNila && (
                          <td className="py-2 lg:py-1 px-4 text-center">
                            <SlotCell
                              status={nilaSlot?.status ?? "Unavailable"}
                              variant="nila"
                              onSelect={() =>
                                handleOpenBooking(timeLabel, "NILA")
                              }
                            />
                          </td>
                        )}

                        {selectedCourt === "BOTH" && (
                          <td className="py-2 lg:py-1 px-4 text-center">
                            {bothAvailable ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenBooking(timeLabel, "BOTH")
                                }
                                className="inline-flex items-center gap-2 rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 px-3.5 py-1 min-h-[30px] hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 shadow-sm active:scale-[0.97] transition-all duration-150 text-xs font-medium cursor-pointer"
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

            <p className="text-xs text-slate-600 px-6 py-4 border-t border-concrete-200">
              {VENUE_CONFIG.policyStatement}
            </p>
          </div>
        </div>
      )}

      {view === "rates" && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-blue-700">
              COURTS &amp; RATES
            </span>
            <h1 className="font-display text-[26px] md:text-[34px] text-navy-900">
              MARTA, NILA, and session rates
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-surface border border-concrete-200 rounded-lg shadow-sm p-6 flex flex-col gap-2">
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

            <div className="bg-surface border border-concrete-200 rounded-lg shadow-sm p-6 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center rounded-md bg-red-600/10 text-red-600 border border-red-600/20 px-3 py-1">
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

          <div className="bg-surface border border-concrete-200 rounded-lg shadow-sm p-6 flex flex-col gap-4">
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
                <dd className="font-mono text-xs text-slate-600">
                  {rates.martaPerBlock}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-navy-900">NILA (Court 2), 2 hours</dt>
                <dd className="font-mono text-xs text-slate-600">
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
                className="inline-flex items-center justify-center rounded-md shadow-sm bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 px-5 py-2.5 min-h-[44px] text-sm font-medium active:scale-[0.97] transition-all cursor-pointer"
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
            <span className="font-mono text-xs text-blue-700">
              NO ACCOUNT REQUIRED
            </span>
            <h1 className="font-display text-[26px] md:text-[36px] text-navy-900 mt-1">
              Find My Booking
            </h1>
          </div>

          <form
            onSubmit={handleLookup}
            className="bg-surface border border-concrete-200 rounded-lg shadow-sm p-6 flex flex-col gap-4"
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
                onChange={(e) => {
                  setLookupQuery(e.target.value);
                  setLookupSubmitted(false);
                }}
                placeholder="e.g. MRT-2026-0419 or 0917 412 8890"
                className="flex-1 rounded-md border border-concrete-200 bg-paper-50 px-3.5 py-2.5 min-h-[44px] text-sm text-ink-900"
              />
              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink font-medium text-sm px-5 py-2.5 min-h-[44px] cursor-pointer transition-colors"
              >
                <Search className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>{searching ? "Searching..." : "Find booking"}</span>
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Sample reference to try:{" "}
              <code className="font-mono">MRT-2026-0419</code>
            </p>
          </form>

          {lookupSubmitted && (
            <div className="flex flex-col gap-3">
              {lookupResults.length === 0 ? (
                <div className="bg-surface border border-concrete-200 rounded-lg p-6 text-sm text-slate-600">
                  No matching booking found. Double-check your reference code or
                  mobile number.
                </div>
              ) : (
                lookupResults.map((b) => (
                  <Link
                    key={b.reference}
                    href={`/booking/${b.reference}`}
                    className="bg-surface border border-concrete-200 hover:border-blue-700 rounded-lg shadow-sm p-5 flex items-center justify-between gap-4 transition-colors"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-sm font-medium text-navy-900">
                        {b.reference}
                      </span>
                      <span className="text-sm text-slate-600">
                        {b.court === "BOTH" ? "MARTA + NILA" : b.court} ·{" "}
                        {b.dateLabel} · {b.timeLabel}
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

      {/* Slide-over Booking Sheet */}
      <AnimatePresence>
        {activeSlot && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setActiveSlot(null)}
              className="fixed inset-0 bg-[#021B4E]/40"
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-sheet-title"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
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
                    type="button"
                    onClick={() => setActiveSlot(null)}
                    aria-label="Close booking review"
                    className="p-2 rounded-md text-slate-600 hover:bg-paper-50 cursor-pointer"
                  >
                    <X className="w-5 h-5 stroke-[1.75]" />
                  </button>
                </div>

                <div className="rounded-md bg-held-bg border border-rally-400/50 px-4 py-3 flex items-center gap-2.5 text-sm text-ink-900">
                  <Clock
                    className="w-4 h-4 stroke-[1.75] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    We&apos;re holding this slot for you for 10:00 minutes.
                  </span>
                </div>

                <dl className="divide-y divide-concrete-200 border-y border-concrete-200 text-sm">
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-600">Date</dt>
                    <dd className="font-medium text-navy-900">
                      {activeSlot.dateLabel}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-600">Time</dt>
                    <dd className="font-mono text-navy-900 tabular-nums">
                      {activeSlot.timeLabel}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-600">Rate</dt>
                    <dd className="font-medium text-slate-600">
                      {activeSlot.court === "BOTH"
                        ? rates.bothCourtsPerBlock
                        : rates.martaPerBlock}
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
                          className={`py-2.5 min-h-[44px] rounded-md border text-sm font-medium cursor-pointer ${paymentMethod === method
                            ? "border-[#021B4E] bg-[#021B4E] text-white"
                            : "border-concrete-200 bg-surface text-ink-900 hover:border-blue-700"
                            }`}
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
                      className="rounded-md bg-error-50 border border-red-600/30 text-red-600 px-3.5 py-2.5 text-sm flex items-start gap-2"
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
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 font-medium text-base px-5 py-3 min-h-[48px] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <CheckCircle2
                    className="w-4 h-4 stroke-[1.75]"
                    aria-hidden="true"
                  />
                  <span>{submitting ? "Confirming..." : "Pay downpayment"}</span>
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

function SlotCell({
  status,
  variant,
  onSelect,
}: {
  status: ScheduleSlot["status"];
  variant: "marta" | "nila";
  onSelect: () => void;
}) {
  if (status === "Available") {
    const cls =
      variant === "marta"
        ? "bg-blue-700/10 text-blue-700 border-blue-700/25 hover:bg-[#021B4E] hover:text-white hover:border-[#021B4E]"
        : "bg-red-600/10 text-red-600 border-red-600/25 hover:bg-red-600 hover:text-white hover:border-red-600";

    return (
      <button
        type="button"
        onClick={onSelect}
        className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-1 min-h-[30px] shadow-sm active:scale-[0.97] transition-all duration-150 text-xs font-medium cursor-pointer ${cls}`}
      >
        Available
      </button>
    );
  }

  if (status === "Held") {
    return (
      <span className="inline-flex items-center rounded-md bg-held-bg text-ink-900 border border-rally-400/30 px-3 py-1 text-xs font-medium">
        Held
      </span>
    );
  }

  if (status === "Booked") {
    return (
      <span className="inline-flex items-center rounded-md bg-[#021B4E] text-white px-3 py-1 text-xs font-medium">
        Booked
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-md bg-concrete-200/55 text-slate-600 border border-concrete-200 px-3 py-1 text-xs">
      Unavailable
    </span>
  );
}
