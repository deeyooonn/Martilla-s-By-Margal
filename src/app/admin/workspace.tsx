"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarDays,
  BadgeCheck,
  SlidersHorizontal,
  Trophy,
  Plus,
  Printer,
  ArrowLeftRight,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ScheduleDatePicker } from "@/components/schedule-date-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { publishedContactDetail, VENUE_CONFIG } from "@/config/venue";
import {
  type BookingRecord,
  type TournamentMatch,
} from "@/data/mock-schedule";
import type { VenueSettingsState } from "@/lib/store";
import { formatVenueDay, getVenueDate } from "@/lib/venue-time";

type AdminTab = "schedule" | "verifications" | "bracket" | "settings";

export default function AdminWorkspace() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("schedule");
  const [today, setToday] = useState("");
  const [dayChoice, setSelectedDay] = useState("");
  const selectedDay = dayChoice || today;
  const [blockedDays, setBlockedDays] = useState<Record<string, boolean>>({});
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [matches, setMatches] = useState<TournamentMatch[]>([]);
  const [settings, setSettings] = useState<VenueSettingsState>({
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
        bookings?: BookingRecord[];
        blockedDays?: Record<string, boolean>;
      };
      if (data.bookings) setBookings(data.bookings);
      if (data.blockedDays) setBlockedDays(data.blockedDays);
    } catch {
      // Ignore fetch errors
    }
  }, []);

  useEffect(() => {
    const updateToday = () => setToday(getVenueDate(new Date()));
    updateToday();
    const timer = window.setInterval(updateToday, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (selectedDay) loadSchedule(selectedDay);
  }, [selectedDay, loadSchedule]);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data: { settings?: VenueSettingsState }) => {
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => { });

    fetch("/api/admin/bracket")
      .then((res) => res.json())
      .then((data: { matches?: TournamentMatch[] }) => {
        if (data.matches) setMatches(data.matches);
      })
      .catch(() => { });
  }, []);

  const pendingBookings = bookings.filter(
    (b) => b.status === "Pending Verification"
  );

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

  const handleConfirmPayment = async (ref: string) => {
    const res = await fetch("/api/admin/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: ref, action: "confirm" }),
    });
    if (res.ok) {
      const data = (await res.json()) as { bookings: BookingRecord[] };
      setBookings(data.bookings);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancelTarget) return;
    const res = await fetch("/api/admin/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reference: cancelTarget.reference,
        action: "cancel",
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { bookings: BookingRecord[] };
      setBookings(data.bookings);
    }
    setCancelTarget(null);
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

  const handleSwapMatchCourt = async (matchId: string) => {
    const res = await fetch("/api/admin/bracket", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { matches: TournamentMatch[] };
      setMatches(data.matches);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2500);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  return (
    <div className="venue-canvas min-h-screen flex flex-col lg:flex-row text-ink-900">
      <aside className="print:hidden hidden lg:flex lg:w-64 lg:flex-col lg:justify-between bg-paper-50 border-r border-concrete-200 p-6 shrink-0">
        <div className="relative z-10 flex flex-col gap-8">
          <div className="flex flex-col items-center">
            <BrandLogo size="sm" />
            <span className="rounded-md bg-blue-700/10 text-blue-700 border border-blue-700/20 px-2 py-0.5 font-accent italic font-bold uppercase text-xs">
              Staff
            </span>
          </div>

          <nav aria-label="Admin sections" className="flex flex-col gap-1.5">
            {[
              { id: "schedule" as const, label: "Schedule", icon: CalendarDays },
              {
                id: "verifications" as const,
                label: "Verify Payments",
                icon: BadgeCheck,
                badge: pendingBookings.length,
              },
              { id: "bracket" as const, label: "Tournament Bracket", icon: Trophy },
              { id: "settings" as const, label: "Rates & Venue", icon: SlidersHorizontal },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className="text-action relative w-full justify-between py-2.5 text-left"
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-pill"
                      transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                      className="absolute inset-0 rounded-md bg-blue-700/10 border border-blue-700/25"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 stroke-[1.75] ${active ? "text-blue-700" : "text-slate-600"
                        }`}
                    />
                    <span
                      className={`text-sm font-medium ${active ? "text-blue-700" : "text-ink-900"
                        }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="relative z-10 rounded-full bg-held-bg text-ink-900 px-2 py-0.5 text-xs font-body tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="relative z-10 pt-6 border-t border-concrete-200 flex flex-col gap-2 text-sm">
          <Link href="/hub" className="text-blue-700 hover:underline py-1">
            Player Booking Hub
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-action justify-start px-0 text-left text-sm text-slate-600"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="stitch-header print:hidden lg:hidden bg-surface border-b border-concrete-200 p-4 flex flex-col gap-3">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="justify-self-start">
              <ThemeToggle />
            </div>
            <BrandLogo size="sm" />
            <Link href="/hub" className="justify-self-end text-xs font-medium text-blue-700">
              Player Hub
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                { id: "schedule", label: "Schedule" },
                { id: "verifications", label: `Verify (${pendingBookings.length})` },
                { id: "bracket", label: "Bracket" },
                { id: "settings", label: "Rates" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className="outline-action px-1.5 text-xs"
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6">
          {/* Page Header */}
          <div className="print:hidden flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-concrete-200 pb-5">
            <div>
              <p className="font-accent italic font-bold uppercase tracking-wider text-sm text-blue-700">
                {VENUE_CONFIG.locationLabel} · Staff Operations
              </p>
              <h1 className="font-display text-3xl md:text-4xl text-navy-900 mt-1">
                Court Operations
              </h1>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="hidden lg:block"><ThemeToggle /></div>
              <button type="button" onClick={handleSignOut} className="outline-action lg:hidden">Sign out</button>
              <button
                type="button"
                onClick={() => setWalkInOpen(true)}
                className="workspace-action"
              >
                <Plus className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>Log Walk-in</span>
              </button>
            </div>
          </div>

          {/* 3 Summary Cards */}
          <section
            aria-label="Operations summary"
            className="print:hidden grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="surface-panel p-5">
              <p className="text-xs text-slate-600">Confirmed Bookings</p>
              <p className="font-accent italic font-bold text-3xl text-navy-900 tabular-nums mt-1">
                {bookings.filter((b) => b.status === "Confirmed").length}
              </p>
            </div>
            <div className="surface-panel p-5">
              <p className="text-xs text-slate-600">Pending Verification</p>
              <p className="font-accent italic font-bold text-3xl text-navy-900 tabular-nums mt-1">
                {pendingBookings.length}
              </p>
            </div>
            <div className="surface-panel p-5">
              <p className="text-xs text-slate-600">Operating Hours</p>
              <p className="font-body text-base font-medium text-navy-900 tabular-nums mt-2">
                8:00 AM – 12:00 AM
              </p>
            </div>
          </section>

          {/* TAB 1: SCHEDULE */}
          {tab === "schedule" && (
            <section className="flex flex-col gap-4">
              <div className="surface-panel p-4 flex flex-wrap items-center justify-between gap-3">
                <ScheduleDatePicker date={selectedDay} today={today} onChange={setSelectedDay} />

                <button
                  type="button"
                  onClick={handleToggleDayBlock}
                  disabled={!selectedDay}
                  className={blockedDays[selectedDay] ? "outline-action" : "danger-action"}
                >
                  {blockedDays[selectedDay]
                    ? "Day Blocked (Click to Reopen)"
                    : "Block Whole Day"}
                </button>
              </div>

              <div className="surface-panel overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-concrete-200 bg-paper-50">
                        <th className="py-3 px-4 font-accent italic uppercase tracking-wider text-slate-600">
                          Time Block
                        </th>
                        <th className="py-3 px-4 font-accent italic uppercase tracking-wider text-blue-700">
                          MARTA (Court 1)
                        </th>
                        <th className="py-3 px-4 font-accent italic uppercase tracking-wider text-red-600">
                          NILA (Court 2)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-concrete-200">
                      {VENUE_CONFIG.timeBlocks.map((time) => {
                        const martaBooking = bookings.find(
                          (b) =>
                            b.dateLabel === selectedDay &&
                            b.timeLabel === time &&
                            (b.court === "MARTA" || b.court === "BOTH") &&
                            b.status !== "Cancelled"
                        );
                        const nilaBooking = bookings.find(
                          (b) =>
                            b.dateLabel === selectedDay &&
                            b.timeLabel === time &&
                            (b.court === "NILA" || b.court === "BOTH") &&
                            b.status !== "Cancelled"
                        );

                        return (
                          <tr key={time}>
                            <td className="py-3 px-4 font-medium text-navy-900 tabular-nums whitespace-nowrap">
                              {time}
                            </td>
                            <td className="py-3 px-4">
                              {blockedDays[selectedDay] ? (
                                <span className="text-xs text-slate-600">
                                  Blocked
                                </span>
                              ) : martaBooking ? (
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="px-2 py-0.5 rounded-control border border-concrete-200 bg-surface text-navy-900 text-xs">
                                    {martaBooking.status}
                                  </span>
                                  <span className="text-xs font-medium text-navy-900">
                                    {martaBooking.playerName}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleExtendBooking(martaBooking, "MARTA")
                                    }
                                    className="outline-action min-h-9 px-2.5 text-xs"
                                  >
                                    Extend +2 hr
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-600">
                                  Available
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {blockedDays[selectedDay] ? (
                                <span className="text-xs text-slate-600">
                                  Blocked
                                </span>
                              ) : nilaBooking ? (
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="px-2 py-0.5 rounded-control border border-concrete-200 bg-surface text-navy-900 text-xs">
                                    {nilaBooking.status}
                                  </span>
                                  <span className="text-xs font-medium text-navy-900">
                                    {nilaBooking.playerName}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleExtendBooking(nilaBooking, "NILA")
                                    }
                                    className="outline-action min-h-9 px-2.5 text-xs"
                                  >
                                    Extend +2 hr
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-600">
                                  Available
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* TAB 2: VERIFY PAYMENTS */}
          {tab === "verifications" && (
            <section className="surface-panel divide-y divide-concrete-200">
              {bookings.map((b) => (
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
                          : b.status === "Pending Verification"
                            ? "bg-held-bg text-ink-900"
                            : "bg-error-50 text-red-600"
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
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {b.status === "Pending Verification" && (
                      <button
                        type="button"
                        onClick={() => handleConfirmPayment(b.reference)}
                        className="outline-action"
                      >
                        Confirm Payment
                      </button>
                    )}
                    {b.status !== "Cancelled" && (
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

          {/* TAB 3: TOURNAMENT BRACKET + PRINT MATCH SHEET */}
          {tab === "bracket" && (
            <section className="flex flex-col gap-4">
              <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-navy-900">
                    Tournament Match Sheet
                  </h2>
                  <p className="text-xs text-slate-600">
                    Swap courts between MARTA and NILA, or print on A4 landscape.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="outline-action"
                >
                  <Printer className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>Print Match Sheet (A4)</span>
                </button>
              </div>

              <div className="surface-panel p-6 flex flex-col gap-6 print:border-0 print:p-0">
                <div className="flex items-center justify-between border-b-2 border-red-600 pb-3">
                  <span className="font-display italic text-xl text-navy-900">
                    Martila&apos;s Pickleball Court by Margal
                  </span>
                  <span className="font-accent italic font-bold uppercase text-sm text-navy-900">
                    Tournament Match Sheet · {formatVenueDay(selectedDay)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {matches.map((m) => (
                    <motion.div
                      key={m.id}
                      layout
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      className="border border-navy-900 rounded-md p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between border-b border-concrete-200 pb-2">
                        <span className="font-accent italic font-bold text-lg text-navy-900">
                          Match {m.matchNumber} · {m.round}
                        </span>
                        <span
                          className={`font-accent italic font-bold uppercase text-xs px-2 py-0.5 rounded border ${m.court === "MARTA"
                            ? "border-blue-700 text-blue-700"
                            : "border-red-600 text-red-600 bg-red-600/5"
                            }`}
                        >
                          {m.court}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-ink-900 font-medium">
                            {m.teamA}
                          </span>
                          <span className="w-10 h-7 border border-navy-900 inline-block" />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-ink-900 font-medium">
                            {m.teamB}
                          </span>
                          <span className="w-10 h-7 border border-navy-900 inline-block" />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSwapMatchCourt(m.id)}
                        className="outline-action mt-1 text-xs print:hidden"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5 stroke-[1.75]" />
                        <span>
                          Swap to {m.court === "MARTA" ? "NILA" : "MARTA"}
                        </span>
                      </button>
                    </motion.div>
                  ))}
                </div>

                <p className="text-xs text-slate-600 border-t border-concrete-200 pt-3">
                  {VENUE_CONFIG.brandName} • {VENUE_CONFIG.tagline}
                </p>
              </div>
            </section>
          )}

          {/* TAB 4: RATES & VENUE SETTINGS */}
          {tab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="surface-panel p-6 flex flex-col gap-5 w-full max-w-2xl mx-auto"
            >
              <div>
                <h2 className="font-display text-2xl text-navy-900">
                  Rates &amp; Venue Settings
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Rates appear in the booking hub. The address, phone and email appear on Contact us.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1 text-xs font-medium text-navy-900">
                  <span>MARTA (Court 1) rate</span>
                  <input
                    type="text"
                    value={settings.martaPerBlock}
                    onChange={(e) =>
                      setSettings({ ...settings, martaPerBlock: e.target.value })
                    }
                    className="rounded-md border border-concrete-200 bg-paper-50 px-3 py-2.5 text-sm text-ink-900"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-navy-900">
                  <span>NILA (Court 2) rate</span>
                  <input
                    type="text"
                    value={settings.nilaPerBlock}
                    onChange={(e) =>
                      setSettings({ ...settings, nilaPerBlock: e.target.value })
                    }
                    className="rounded-md border border-concrete-200 bg-paper-50 px-3 py-2.5 text-sm text-ink-900"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-navy-900 sm:col-span-2">
                  <span>Both courts (MARTA + NILA) rate</span>
                  <input
                    type="text"
                    value={settings.bothCourtsPerBlock}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bothCourtsPerBlock: e.target.value,
                      })
                    }
                    className="rounded-md border border-concrete-200 bg-paper-50 px-3 py-2.5 text-sm text-ink-900"
                  />
                </label>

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
                  Log Walk-in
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
