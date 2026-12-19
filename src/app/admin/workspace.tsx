"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { awaitingApproval, oldestFirst, overlaps } from "@/lib/booking-workflow";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  BadgeCheck,
  Plus,
  X,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { ScheduleDatePicker } from "@/components/schedule-date-picker";
import { publishedContactDetail, VENUE_CONFIG, DEFAULT_RATE_SCHEDULE, RATE_BANDS } from "@/config/venue";
import {
  type BookingRecord,
  type ScheduleSlot,
} from "@/data/mock-schedule";
import type { VenueSettingsState } from "@/lib/store";
import { formatVenueDay, getVenueDate, getBlockPhase } from "@/lib/venue-time";
import { courtSlotStatus } from "@/lib/slot-availability";

type AdminTab = "schedule" | "verifications" | "settings";

export default function AdminWorkspace() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("verifications");
  const [scheduleCourt, setScheduleCourt] = useState<"MARTA" | "NILA">("MARTA");
  const [today, setToday] = useState("");
  const [dayChoice, setSelectedDay] = useState("");
  const selectedDay = dayChoice || today;
  const [blockedDays, setBlockedDays] = useState<Record<string, boolean>>({});
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [slots, setSlots] = useState<ScheduleSlot[]>([]);
  const [now, setNow] = useState<Date | null>(null);
  const [savingSlot, setSavingSlot] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [scheduleLoadedDay, setScheduleLoadedDay] = useState("");
  const [settings, setSettings] = useState<VenueSettingsState>({
    rateSchedule: structuredClone(DEFAULT_RATE_SCHEDULE),
    martaPerBlock: VENUE_CONFIG.rates.martaPerBlock,
    nilaPerBlock: VENUE_CONFIG.rates.nilaPerBlock,
    bothCourtsPerBlock: VENUE_CONFIG.rates.bothCourtsPerBlock,
    address: VENUE_CONFIG.contact.address,
    phone: VENUE_CONFIG.contact.phone,
    email: VENUE_CONFIG.contact.email,
    gcashNumber: VENUE_CONFIG.contact.gcashNumber,
    mayaNumber: VENUE_CONFIG.contact.mayaNumber,
  });
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [showAllBookings, setShowAllBookings] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [savingPayment, setSavingPayment] = useState<string | null>(null);

  // Walk-in dialog
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInName, setWalkInName] = useState("");
  const [walkInCourt, setWalkInCourt] = useState<"MARTA" | "NILA">("MARTA");
  const [walkInTime, setWalkInTime] = useState<string>(VENUE_CONFIG.timeBlocks[2]);

  // Cancel confirmation dialog
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null);

  const loadSchedule = useCallback(async (day: string) => {
    try {
      const res = await fetch(
        `/api/admin/schedule?date=${encodeURIComponent(day)}`
      );
      const data = (await res.json()) as {
        slots?: ScheduleSlot[];
        bookings?: BookingRecord[];
        blockedDays?: Record<string, boolean>;
      };
      if (data.bookings) setBookings(data.bookings);
      if (res.ok && data.slots) { setSlots(data.slots); setScheduleLoadedDay(day); setScheduleError(""); }
      if (data.blockedDays) setBlockedDays(data.blockedDays);
    } catch {
      setScheduleError("Could not refresh the schedule. Please try again.");
    }
  }, []);

  useEffect(() => {
    const updateToday = () => { const instant = new Date(); setToday(getVenueDate(instant)); setNow(instant); };
    updateToday();
    const timer = window.setInterval(updateToday, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedDay) return;
    loadSchedule(selectedDay);
    const timer = window.setInterval(() => loadSchedule(selectedDay), 5000);
    return () => window.clearInterval(timer);
  }, [selectedDay, loadSchedule]);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data: { settings?: VenueSettingsState }) => {
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => { });

  }, []);

  const selectedBookings = bookings.filter((booking) => booking.dateLabel === selectedDay);
  const pendingBookings = bookings.filter(
    (b) => awaitingApproval(b) || b.status === "Awaiting Payment"
  ).sort(oldestFirst);

  const paymentBookings = showAllBookings ? selectedBookings : pendingBookings;
  const pageCopy = {
    schedule: { title: "Bookings", description: "Choose a day to manage bookings for MARTA and NILA." },
    verifications: { title: "Payments", description: "Review payments and manage bookings for the selected day." },
    settings: { title: "Venue settings", description: "Keep your court rates and contact details up to date." },
  }[tab];

  const handleToggleDayBlock = async () => {
    const res = await fetch("/api/admin/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dateLabel: selectedDay }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        blockedDays: Record<string, boolean>;
      };
      setBlockedDays(data.blockedDays);
    }
  };

  const handleOpenPlay = async (timeLabel: string, enabled: boolean) => {
    if (savingSlot) return;
    setSavingSlot(true);
    setScheduleError("");
    try {
      const res = await fetch("/api/admin/open-play", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ court: scheduleCourt, dateLabel: selectedDay, timeLabel, enabled }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to update open play.");
      await loadSchedule(selectedDay);
    } catch (error) { setScheduleError(error instanceof Error ? error.message : "Connection lost. Try again."); }
    finally { setSavingSlot(false); }
  };

  const handlePaymentAction = async (reference: string, action: "accept" | "confirm" | "cancel" | "check") => {
    if (savingPayment) return;
    setSavingPayment(reference);
    setPaymentError("");
    try {
      const res = await fetch("/api/admin/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference, action }) });
      const data = await res.json() as { bookings?: BookingRecord[]; error?: string };
      if (data.bookings) setBookings(data.bookings);
      if (!res.ok) throw new Error(data.error || "Unable to update this request.");
      if (action === "cancel") setCancelTarget(null);
    } catch (error) { setPaymentError(error instanceof Error ? error.message : "Connection lost. Try again."); }
    finally { setSavingPayment(null); }
  };
  const handleCancelBooking = async () => {
    if (cancelTarget) await handlePaymentAction(cancelTarget.reference, "cancel");
  };
  const handleAddWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim()) return;
    const res = await fetch("/api/admin/bookings/walkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        court: walkInCourt,
        dateLabel: selectedDay,
        timeLabel: walkInTime,
        playerName: walkInName.trim(),
      }),
    });
    if (res.ok) {
      await loadSchedule(selectedDay);
      setWalkInName("");
      setWalkInOpen(false);
    }
  };

  const handleExtendBooking = async (
    booking: BookingRecord,
    court: "MARTA" | "NILA"
  ) => {
    const res = await fetch("/api/admin/bookings/extend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reference: booking.reference,
        court,
        dateLabel: booking.dateLabel,
        timeLabel: booking.timeLabel,
      }),
    });
    if (res.ok) {
      await loadSchedule(selectedDay);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2500);
    } else {
      setSettingsError("Check your rates and try saving again.");
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  return (
    <div className="venue-canvas min-h-screen flex flex-col text-ink-900">
      <SiteHeader action={<Link href="/hub" className="text-action">Player hub</Link>} />
      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="min-w-0 flex-1 p-4 md:p-8 max-w-3xl w-full mx-auto flex flex-col gap-5">
          <nav aria-label="Staff sections" className="print:hidden flex gap-1 border-b border-concrete-200 pb-3">
            {([{ id: "verifications", label: "Payments" }, { id: "schedule", label: "Bookings" }, { id: "settings", label: "Settings" }] as const).map((item) => (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id}
                className={`text-action flex-1 sm:flex-none ${tab === item.id ? "bg-surface text-navy-900" : "text-slate-600"}`}>
                {item.label}
              </button>
            ))}
          </nav>
          <div className="print:hidden flex items-center justify-between gap-3">
            <h1 className="font-display text-3xl text-navy-900">{pageCopy.title}</h1>
            {tab === "schedule" && (
              <button type="button" disabled={!selectedDay || blockedDays[selectedDay]} onClick={() => setWalkInOpen(true)} className="workspace-action">
                <Plus className="size-4" aria-hidden="true" /> Add booking
              </button>
            )}
          </div>

          {(tab === "schedule" || (tab === "verifications" && showAllBookings)) && (
            <div className="print:hidden flex flex-wrap items-center justify-between gap-4">
              <ScheduleDatePicker date={selectedDay} today={today} onChange={setSelectedDay} />

            </div>
          )}

          {/* TAB 1: SCHEDULE */}
          {tab === "schedule" && (
            <section className="flex flex-col gap-4">
              <p className="text-sm text-slate-600">Assign open play to a court and time below. Open-play slots are reserved from private booking.</p>
              {scheduleError && <p role="alert" className="text-sm text-error-600">{scheduleError}</p>}
              {blockedDays[selectedDay] && <p role="status" className="rounded-control border border-concrete-200 bg-surface p-4 text-sm text-slate-600">This day is closed for bookings. Reopen it under Day options below.</p>}
              <div className="flex gap-2" aria-label="Choose court">
                {(["MARTA", "NILA"] as const).map((court) => (
                  <button key={court} type="button" onClick={() => setScheduleCourt(court)} aria-pressed={scheduleCourt === court}
                    className={`outline-action flex-1 ${scheduleCourt === court ? "bg-action-hover" : ""}`}>
                    <span className={`font-accent text-lg font-bold italic ${court === "MARTA" ? "text-blue-700" : "text-court-red"}`}>{court}</span>
                  </button>
                ))}
              </div>
              <div className="surface-panel divide-y divide-concrete-200">
                {VENUE_CONFIG.timeBlocks.map((time) => {
                  const phase = now && selectedDay ? getBlockPhase(selectedDay, time, now) : "past";
                  const slot = slots.find((item) => item.court === scheduleCourt && item.timeLabel === time);
                  const status = courtSlotStatus(slots, scheduleCourt, time, phase, Boolean(blockedDays[selectedDay]));
                  const booking = selectedBookings.find((item) => item.timeLabel === time && (item.court === scheduleCourt || item.court === "BOTH") && (item.status === "Confirmed" || item.status === "Awaiting Payment"));
                  return (
                    <div key={time} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                      <span className="text-sm font-medium tabular-nums">{time}</span>
                      <span className="slot-status rounded px-2 py-1 text-xs" data-status={status}>{status}</span>
                      {blockedDays[selectedDay] ? <span className="text-sm text-slate-600">Closed</span> : booking ? (
                        <details className="max-w-full text-sm">
                          <summary className="min-h-11 cursor-pointer py-3 text-navy-900">{booking.playerName}</summary>
                          <div className="flex flex-wrap items-center gap-3 pb-2">
                            <span className="text-xs text-slate-600">{booking.status}</span>
                            <button type="button" className="outline-action text-xs" onClick={() => handleExtendBooking(booking, scheduleCourt)}>Extend +2 hr</button>
                            <button type="button" className="text-action text-xs" onClick={() => setCancelTarget(booking)}>Cancel booking</button>
                          </div>
                        </details>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {slot?.status === "Available" && phase === "future" && <button type="button" disabled={scheduleLoadedDay !== selectedDay} className="text-action text-slate-600" aria-label={`Add booking for ${scheduleCourt}, ${time}`} onClick={() => { setWalkInCourt(scheduleCourt); setWalkInTime(time); setWalkInOpen(true); }}>Add booking</button>}
                          {phase !== "past" && (slot?.status === "Available" || slot?.status === "Open play") && <button type="button" disabled={savingSlot || scheduleLoadedDay !== selectedDay} className="outline-action text-xs" aria-label={`${slot.status === "Open play" ? "Remove" : "Assign"} open play for ${scheduleCourt}, ${time}`} onClick={() => handleOpenPlay(time, slot.status !== "Open play")}>{slot.status === "Open play" ? "Remove open play" : "Assign open play"}</button>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <details className="print:hidden rounded-control border border-concrete-200 px-4">
                <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-slate-600">Day options</summary>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-concrete-200 py-4">
                  <p className="max-w-md text-sm text-slate-600">Close this date to new bookings, or reopen it when the courts are ready.</p>
                  <button type="button" onClick={handleToggleDayBlock} disabled={!selectedDay} className="outline-action">
                    {blockedDays[selectedDay] ? "Reopen day" : "Close day for bookings"}
                  </button>
                </div>
              </details>
            </section>
          )}

          {/* TAB 2: VERIFY PAYMENTS */}
          {tab === "verifications" && (
            <section className="surface-panel divide-y divide-concrete-200">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <h2 className="font-display text-xl">{showAllBookings ? "Payment history" : "Requests & payments"}</h2>
                <button type="button" className="outline-action" aria-pressed={showAllBookings} onClick={() => setShowAllBookings((value) => !value)}>
                  {showAllBookings ? "Show pending only" : "View history"}
                </button>
              </div>
              <p className="px-4 py-3 text-sm text-slate-600">Oldest requests first. Accept a request to give the customer {VENUE_CONFIG.holdMinutes} minutes to pay. PayMongo confirms successful payments automatically.</p>
              {paymentError && <p role="alert" className="p-4 text-sm text-error-600">{paymentError}</p>}
              {paymentBookings.length === 0 && (
                <div className="px-5 py-12 text-center">
                  <BadgeCheck className="mx-auto mb-3 size-6 text-slate-600" aria-hidden="true" />
                  <p className="font-medium text-navy-900">{showAllBookings ? "No bookings for this day" : "Nothing to review"}</p>
                  <p className="mt-2 text-sm text-slate-600">{showAllBookings ? "Choose another date to see its bookings." : "New requests appear here, oldest first."}</p>
                </div>
              )}
              {paymentBookings.map((b) => (
                <div
                  key={b.reference}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-body text-sm font-medium text-navy-900">
                        {b.reference}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded font-medium ${b.status === "Confirmed"
                          ? "bg-success-50 text-success-900"
                          : (awaitingApproval(b) || b.status === "Awaiting Payment")
                            ? "bg-held-bg text-ink-900"
                            : "bg-error-50 text-error-600"
                          }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="text-sm text-ink-900">
                      {b.playerName} ({b.phone}) ·{" "}
                      <strong>
                        {b.court === "BOTH" ? "MARTA + NILA" : b.court}
                      </strong>
                    </p>
                    <p className="text-xs text-slate-600">
                      {formatVenueDay(b.dateLabel)} · {b.timeLabel} · {b.amountLabel}
                    </p>
                    {b.queueOrder && <p className="text-xs text-slate-600">Request #{b.queueOrder}</p>}
                    {b.checkout?.review && <p role="alert" className="text-xs text-error-600">{b.checkout.review}</p>}
                    {b.paymentExpiresAt && b.status === "Awaiting Payment" && <p className="text-xs text-slate-600">Pay before {new Date(b.paymentExpiresAt).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" })}</p>}
                    {b.statusReason && <p className="max-w-md text-xs text-slate-600">{b.statusReason}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {awaitingApproval(b) && <button type="button" disabled={Boolean(savingPayment) || bookings.some((other) => other.reference !== b.reference && overlaps(b, other) && (other.status === "Awaiting Payment" || other.status === "Confirmed"))} onClick={() => handlePaymentAction(b.reference, "accept")} className="workspace-action">Accept request</button>}
                    {b.status === "Awaiting Payment" && <Link href={`/booking/${b.reference}#payment`} className="text-action">Customer payment page</Link>}
                    {b.status === "Awaiting Payment" && (
                      <button
                        type="button"
                        disabled={Boolean(savingPayment)} onClick={() => handlePaymentAction(b.reference, b.paymentMethod === "PayMongo" || b.checkout ? "check" : "confirm")}
                        className="outline-action"
                      >
                        {b.paymentMethod === "PayMongo" || b.checkout ? "Check payment" : "Confirm legacy payment"}
                      </button>
                    )}
                    {(awaitingApproval(b) || b.status === "Awaiting Payment" || b.status === "Confirmed") && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(b)}
                        className="danger-action"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* TAB 4: RATES & VENUE SETTINGS */}
          {tab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="surface-panel p-5 sm:p-6 flex flex-col gap-6 w-full max-w-3xl"
            >
              <div>
                <h2 className="font-display text-2xl text-navy-900">
                  Court rates
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Set the price for each 2-hour session. These rates appear in the player hub.
                </p>
              </div>

              <label className="flex max-w-xs flex-col gap-2 text-sm">
                Night rate starts at
                <select value={settings.rateSchedule.nightStartsAt ?? ""} onChange={(event) => setSettings({ ...settings, rateSchedule: { ...settings.rateSchedule, nightStartsAt: event.target.value === "" ? null : Number(event.target.value) } })} className="min-h-11 rounded-control border border-concrete-200 bg-paper-50 px-3">
                  <option value="">Choose a time</option>
                  {VENUE_CONFIG.timeBlocks.map((time, index) => <option key={time} value={8 + index * 2}>{time.split(" to ")[0]}</option>)}
                </select>
              </label>
              <p className="text-sm text-slate-600">Prices in PHP per 2-hour session. Weekends are Saturday and Sunday. The session start time determines the rate.</p>
              {RATE_BANDS.map((band) => (
                <fieldset key={band.id} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <legend className="mb-3 text-sm font-medium">{band.label}</legend>
                  {(["MARTA", "NILA", "BOTH"] as const).map((court) => (
                    <label key={court} className="flex flex-col gap-2 text-sm text-slate-600">
                      {court === "BOTH" ? "MARTA + NILA" : court}
                      <input type="number" min="0.01" max="100000" step="0.01" placeholder="Not set" value={settings.rateSchedule.prices[band.id][court] ?? ""}
                        onChange={(event) => setSettings({ ...settings, rateSchedule: { ...settings.rateSchedule, prices: { ...settings.rateSchedule.prices, [band.id]: { ...settings.rateSchedule.prices[band.id], [court]: event.target.value === "" ? null : Number(event.target.value) } } } })}
                        className="min-h-11 w-full rounded-control border border-concrete-200 bg-paper-50 px-3 text-ink-900" />
                    </label>
                  ))}
                </fieldset>
              ))}
              <section className="rounded-control border border-concrete-200 p-4">
                <h3 className="font-display text-lg">PayMongo payments</h3>
                <p className="mt-2 text-sm text-slate-600">Customers choose their payment method in PayMongo’s secure checkout. Successful payments confirm bookings automatically. Provider credentials and the payment webhook are configured on the server.</p>
              </section>
              {settingsError && <p role="alert" className="text-sm text-error-600">{settingsError}</p>}

              <details className="border-y border-concrete-200 py-1">
                <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-navy-900">Contact details</summary>
                <p className="mb-4 text-sm text-slate-600">Shown on the Contact us page.</p>
                <div className="grid grid-cols-1 gap-4 pb-5 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-xs font-medium text-navy-900 sm:col-span-2">
                  <span>Venue address</span>
                  <input type="text" value={publishedContactDetail(settings.address)}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="rounded-md border border-concrete-200 bg-paper-50 px-3 py-2.5 text-sm text-ink-900" />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-navy-900">
                  <span>Venue phone</span>
                  <input
                    type="text"
                    value={publishedContactDetail(settings.phone)}
                    onChange={(e) =>
                      setSettings({ ...settings, phone: e.target.value })
                    }
                    className="rounded-md border border-concrete-200 bg-paper-50 px-3 py-2.5 text-sm text-ink-900"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-navy-900">
                  <span>Venue email</span>
                  <input
                    type="email"
                    value={publishedContactDetail(settings.email)}
                    onChange={(e) =>
                      setSettings({ ...settings, email: e.target.value })
                    }
                    className="rounded-md border border-concrete-200 bg-paper-50 px-3 py-2.5 text-sm text-ink-900"
                  />
                </label>
              </div>

              </details>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="workspace-action"
                >
                  Save venue settings
                </button>
                {settingsSaved && (
                  <span className="text-xs font-medium text-success-900">
                    Saved!
                  </span>
                )}
              </div>
            </form>
          )}
          {tab === "settings" && (
            <div className="print:hidden flex flex-wrap gap-3">
              <button type="button" onClick={handleSignOut} className="text-action text-slate-600">Sign out</button>
            </div>
          )}
        </main>
      </div>

      {/* Walk-in Modal */}
      <AnimatePresence>
        {walkInOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWalkInOpen(false)}
              className="fixed inset-0 bg-brand-navy/40"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="walkin-title"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="relative z-10 w-full max-w-md bg-surface border border-concrete-200 rounded-lg p-6 shadow-xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-concrete-200">
                <h2 id="walkin-title" className="font-display text-xl text-navy-900">
                  Add booking
                </h2>
                <button
                  type="button"
                  onClick={() => setWalkInOpen(false)}
                  aria-label="Close modal"
                  className="text-action size-11 px-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleAddWalkIn} className="mt-4 flex flex-col gap-4">
                <div>
                  <label
                    htmlFor="walkin-name"
                    className="text-sm font-medium text-navy-900 block mb-1"
                  >
                    Player or group name
                  </label>
                  <input
                    id="walkin-name"
                    type="text"
                    required
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    placeholder="e.g. Walk-in Group"
                    className="w-full rounded-md border border-concrete-200 bg-paper-50 px-3 py-2.5 text-sm text-ink-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="walkin-court"
                      className="text-sm font-medium text-navy-900 block mb-1"
                    >
                      Court
                    </label>
                    <select
                      id="walkin-court"
                      value={walkInCourt}
                      onChange={(e) =>
                        setWalkInCourt(e.target.value as "MARTA" | "NILA")
                      }
                      className="w-full rounded-md border border-concrete-200 px-3 py-2.5 text-sm bg-paper-50 text-ink-900"
                    >
                      <option value="MARTA">MARTA</option>
                      <option value="NILA">NILA</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="walkin-time"
                      className="text-sm font-medium text-navy-900 block mb-1"
                    >
                      Time block
                    </label>
                    <select
                      id="walkin-time"
                      value={walkInTime}
                      onChange={(e) => setWalkInTime(e.target.value)}
                      className="w-full rounded-md border border-concrete-200 px-3 py-2.5 text-sm bg-paper-50 text-ink-900"
                    >
                      {VENUE_CONFIG.timeBlocks.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="workspace-action"
                >
                  Save walk-in
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Destructive Cancellation Confirmation Modal */}
      <AnimatePresence>
        {cancelTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCancelTarget(null)}
              className="fixed inset-0 bg-brand-navy/40"
            />
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="cancel-title"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="relative z-10 w-full max-w-md bg-surface border border-concrete-200 rounded-lg p-6 shadow-xl flex flex-col gap-4"
            >
              <h2 id="cancel-title" className="font-display text-xl text-navy-900">
                Cancel booking {cancelTarget.reference}?
              </h2>
              <p className="text-sm text-slate-600">
                This marks {cancelTarget.playerName}&apos;s slot ({cancelTarget.court} ·{" "}
                {formatVenueDay(cancelTarget.dateLabel)} {cancelTarget.timeLabel}) as cancelled
                and reopens the slot.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  className="outline-action"
                >
                  Keep booking
                </button>
                <button
                  type="button"
                  onClick={handleCancelBooking}
                  className="danger-action bg-error-50"
                >
                  Cancel booking
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
