"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Search, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { VENUE_CONFIG, type CourtId } from "@/config/venue";
import {
  buildInitialSchedule,
  INITIAL_BOOKINGS,
  SCHEDULE_DAYS,
  type BookingRecord,
  type ScheduleSlot,
} from "@/data/mock-schedule";
import { HubShell, type HubView } from "@/components/hub-shell";
import { TwoPaddleSwitcher } from "@/components/two-paddle-switcher";

const STORAGE_KEY = "martilas_demo_bookings";

function isValidPhMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return /^09\d{9}$/.test(digits);
}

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
    buildInitialSchedule(VENUE_CONFIG.timeBlocks)
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);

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

  // Lookup state
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupSubmitted, setLookupSubmitted] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as BookingRecord[];
        setBookings([...parsed, ...INITIAL_BOOKINGS]);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (initialViewParam === "rates" || initialViewParam === "lookup") {
      setView(initialViewParam);
    } else if (initialViewParam === null) {
      setView("schedule");
    }
  }, [initialViewParam]);

  const daySlots = useMemo(() => {
    return slots.filter((s) => s.dateLabel === selectedDay);
  }, [slots, selectedDay]);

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

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSlot) return;

    if (!playerName.trim()) {
      setFormError("Please enter your name so we know who is playing.");
      return;
    }

    if (!isValidPhMobile(phone)) {
      setFormError(
        "That phone number doesn't look right. Use a number like 0917 123 4567."
      );
      return;
    }

    if (!policyAccepted) {
      setFormError(
        "Please confirm that you understand downpayments are non-refundable."
      );
      return;
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const reference = `MRT-2026-${randomCode}`;

    const newRecord: BookingRecord = {
      reference,
      court: activeSlot.court,
      dateLabel: activeSlot.dateLabel,
      timeLabel: activeSlot.timeLabel,
      playerName: playerName.trim(),
      phone: phone.trim(),
      status: "Confirmed",
      paymentMethod,
      amountLabel: `TBD (${paymentMethod})`,
      createdAt: "Just now",
    };

    try {
      const existingRaw = sessionStorage.getItem(STORAGE_KEY);
      const existing: BookingRecord[] = existingRaw ? JSON.parse(existingRaw) : [];
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify([newRecord, ...existing]));
    } catch {
      // Ignore storage errors
    }

    setSlots((prev) =>
      prev.map((s) => {
        if (
          s.dateLabel === activeSlot.dateLabel &&
          s.timeLabel === activeSlot.timeLabel &&
          (activeSlot.court === "BOTH" || s.court === activeSlot.court)
        ) {
          return { ...s, status: "Booked", reference };
        }
        return s;
      })
    );

    setActiveSlot(null);
    router.push(`/booking/${reference}`);
  };

  const lookupResults = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) return [];
    const digits = q.replace(/\D/g, "");
    return bookings.filter((b) => {
      const refMatch = b.reference.toLowerCase().includes(q);
      const phoneMatch =
        digits.length >= 4 && b.phone.replace(/\D/g, "").includes(digits);
      return refMatch || phoneMatch;
    });
  }, [lookupQuery, bookings]);

  return (
    <HubShell activeView={view} onSelectView={setView}>
      {view === "schedule" && (
        <div className="flex flex-col gap-6">
          {/* Header with Two-Paddle Switcher */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs text-blue-700">
                BOOKING HUB · ASIA/MANILA
              </span>
              <h1 className="font-display text-[26px] md:text-[36px] leading-[1.15] text-navy-900">
                Schedule &amp; availability
              </h1>
            </div>

            <TwoPaddleSwitcher
              value={selectedCourt}
              onChange={setSelectedCourt}
              showBothOption
              compact
            />
          </div>

          {/* 7-Day Week Selector (Stitch grid-cols-7) */}
          <div className="bg-white border border-concrete-200/70 rounded-lg shadow-sm p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600">
                Select a day (7-day window)
              </span>
              <span className="font-mono text-xs text-navy-900">
                {selectedDay}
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
                    className={`rounded-md py-2.5 px-1 min-h-[44px] flex flex-col items-center justify-center transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                      active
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

          {/* Side-by-Side Schedule Table matching Stitch BookingHub */}
          <div className="bg-white border border-concrete-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 border-b border-concrete-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-[22px] text-navy-900">
                  8 two-hour blocks (8 AM–12 AM)
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded-md bg-blue-700/10 text-blue-700 border border-blue-700/20 px-2.5 py-0.5">
                    Available
                  </span>
                  <span className="rounded-md bg-held-bg text-ink-900 border border-rally-400/30 px-2.5 py-0.5">
                    Held
                  </span>
                  <span className="rounded-md bg-navy-900 text-white px-2.5 py-0.5">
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
                    <th className="py-3 px-4 font-accent italic uppercase tracking-wider text-xs text-slate-600">
                      Time
                    </th>
                    {showMarta && (
                      <th className="py-3 px-4 text-center font-accent italic uppercase tracking-wider text-xs text-blue-700">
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
                    const martaSlot = daySlots.find(
                      (s) => s.court === "MARTA" && s.timeLabel === timeLabel
                    );
                    const nilaSlot = daySlots.find(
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
                        <td className="py-3 px-4 font-mono text-xs text-navy-900 tabular-nums whitespace-nowrap">
                          {timeLabel}
                        </td>

                        {showMarta && (
                          <td className="py-3 px-4 text-center">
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
                          <td className="py-3 px-4 text-center">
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
                          <td className="py-3 px-4 text-center">
                            {bothAvailable ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenBooking(timeLabel, "BOTH")
                                }
                                className="inline-flex items-center gap-2 rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 px-4 py-1.5 min-h-[44px] hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 shadow-sm active:scale-[0.97] transition-all duration-150 text-xs font-medium cursor-pointer"
                              >
                                Book both
                              </button>
                            ) : (
                              <span className="inline-flex items-center rounded-md bg-concrete-200/55 text-slate-600 border border-concrete-200 px-3 py-1 text-xs">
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
        <div className="flex flex-col gap-6">
          <div className="border-b border-concrete-200 pb-4">
            <span className="font-mono text-xs text-blue-700">
              {VENUE_CONFIG.locationLabel.toUpperCase()}
            </span>
            <h1 className="font-display text-[26px] md:text-[36px] text-navy-900 mt-1">
              Courts &amp; Rates
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(["MARTA", "NILA"] as const).map((courtKey) => {
              const court = VENUE_CONFIG.courts[courtKey];
              const isMarta = courtKey === "MARTA";
              return (
                <article
                  key={courtKey}
                  className="bg-white border border-concrete-200 rounded-lg shadow-sm overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-concrete-200">
                    <img
                      src={court.image}
                      alt={court.imageAlt}
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <div className="p-6 flex flex-col gap-3 flex-1 justify-between">
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-accent italic font-bold uppercase tracking-wider text-xl ${
                          isMarta ? "text-blue-700" : "text-red-600"
                        }`}
                      >
                        {court.name} ({court.secondaryLabel})
                      </span>
                      <span className="text-xs px-2.5 py-1 rounded bg-paper-50 border border-concrete-200 text-slate-600">
                        Covered court
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{court.description}</p>
                    <div className="pt-3 border-t border-concrete-200 flex items-center justify-between">
                      <span className="text-sm font-medium text-navy-900 tabular-nums">
                        {isMarta
                          ? VENUE_CONFIG.rates.martaPerBlock
                          : VENUE_CONFIG.rates.nilaPerBlock}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCourt(courtKey);
                          setView("schedule");
                        }}
                        className="rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink text-xs font-medium px-3.5 py-2 min-h-[40px] cursor-pointer transition-colors"
                      >
                        Book {court.name}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="bg-white border border-concrete-200 rounded-lg shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg text-navy-900">
                MARTA + NILA (Both courts)
              </p>
              <p className="text-sm text-slate-600">
                {VENUE_CONFIG.rates.bothCourtsPerBlock} ·{" "}
                {VENUE_CONFIG.rates.downpaymentNote}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedCourt("BOTH");
                setView("schedule");
              }}
              className="shrink-0 rounded-md border border-blue-700/25 bg-blue-700/10 text-blue-700 hover:bg-blue-700/20 text-sm font-medium px-4 py-2.5 min-h-[44px] cursor-pointer"
            >
              Book both courts
            </button>
          </div>
        </div>
      )}

      {view === "lookup" && (
        <div className="max-w-2xl flex flex-col gap-6">
          <div className="border-b border-concrete-200 pb-4">
            <span className="font-mono text-xs text-blue-700">
              NO ACCOUNT REQUIRED
            </span>
            <h1 className="font-display text-[26px] md:text-[36px] text-navy-900 mt-1">
              Find My Booking
            </h1>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setLookupSubmitted(true);
            }}
            className="bg-white border border-concrete-200 rounded-lg shadow-sm p-6 flex flex-col gap-4"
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
                className="inline-flex items-center justify-center gap-2 rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink font-medium text-sm px-5 py-2.5 min-h-[44px] cursor-pointer transition-colors"
              >
                <Search className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>Find booking</span>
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
                <div className="bg-white border border-concrete-200 rounded-lg p-6 text-sm text-slate-600">
                  No matching booking found. Double-check your reference code or
                  mobile number.
                </div>
              ) : (
                lookupResults.map((b) => (
                  <Link
                    key={b.reference}
                    href={`/booking/${b.reference}`}
                    className="bg-white border border-concrete-200 hover:border-blue-700 rounded-lg shadow-sm p-5 flex items-center justify-between gap-4 transition-colors"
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
              className="fixed inset-0 bg-navy-900/40"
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
              className="relative z-10 w-full max-w-md bg-white h-full overflow-y-auto p-6 flex flex-col justify-between gap-6 border-l border-concrete-200 shadow-xl"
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
                      {VENUE_CONFIG.rates.martaPerBlock}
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
                      className="rounded-md border border-concrete-200 px-3.5 py-2.5 min-h-[44px] text-sm text-ink-900"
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
                      className="rounded-md border border-concrete-200 px-3.5 py-2.5 min-h-[44px] text-sm text-ink-900 tabular-nums"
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
                          className={`py-2.5 min-h-[44px] rounded-md border text-sm font-medium cursor-pointer ${
                            paymentMethod === method
                              ? "border-navy-900 bg-navy-900 text-white"
                              : "border-concrete-200 bg-white text-ink-900 hover:border-navy-900"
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
                      className="mt-1 w-4 h-4 rounded border-concrete-200 text-navy-900"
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
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 font-medium text-base px-5 py-3 min-h-[48px] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <CheckCircle2
                    className="w-4 h-4 stroke-[1.75]"
                    aria-hidden="true"
                  />
                  <span>Pay downpayment</span>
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
        ? "bg-blue-700/10 text-blue-700 border-blue-700/25 hover:bg-navy-900 hover:text-white hover:border-navy-900"
        : "bg-red-600/10 text-red-600 border-red-600/25 hover:bg-red-600 hover:text-white hover:border-red-600";

    return (
      <button
        type="button"
        onClick={onSelect}
        className={`inline-flex items-center gap-2 rounded-md border px-4 py-1.5 min-h-[44px] shadow-sm active:scale-[0.97] transition-all duration-150 text-xs font-medium cursor-pointer ${cls}`}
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
      <span className="inline-flex items-center rounded-md bg-navy-900 text-white px-3 py-1 text-xs font-medium">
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
