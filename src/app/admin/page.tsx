"use client";

import React, { useState } from "react";
import Link from "next/link";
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
import { ThemeToggle } from "@/components/theme-toggle";
import { VENUE_CONFIG } from "@/config/venue";
import {
  INITIAL_BOOKINGS,
  INITIAL_TOURNAMENT_MATCHES,
  SCHEDULE_DAYS,
  type BookingRecord,
  type TournamentMatch,
} from "@/data/mock-schedule";

type AdminTab = "schedule" | "verifications" | "bracket" | "settings";

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("schedule");
  const [selectedDay, setSelectedDay] = useState<string>(SCHEDULE_DAYS[0]);
  const [blockedDays, setBlockedDays] = useState<Record<string, boolean>>({});
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [matches, setMatches] = useState<TournamentMatch[]>(
    INITIAL_TOURNAMENT_MATCHES
  );

  // Walk-in dialog
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInName, setWalkInName] = useState("");
  const [walkInCourt, setWalkInCourt] = useState<"MARTA" | "NILA">("MARTA");
  const [walkInTime, setWalkInTime] = useState<string>(VENUE_CONFIG.timeBlocks[2]);

  // Cancel confirmation dialog (Section 7.1: red-600 destructive always with confirmation step)
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null);

  const pendingBookings = bookings.filter(
    (b) => b.status === "Pending Verification"
  );

  const handleConfirmPayment = (ref: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.reference === ref ? { ...b, status: "Confirmed" } : b))
    );
  };

  const handleCancelBooking = () => {
    if (!cancelTarget) return;
    setBookings((prev) =>
      prev.map((b) =>
        b.reference === cancelTarget.reference
          ? { ...b, status: "Cancelled" }
          : b
      )
    );
    setCancelTarget(null);
  };

  const handleAddWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim()) return;
    const ref = `WLK-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookings((prev) => [
      {
        reference: ref,
        court: walkInCourt,
        dateLabel: selectedDay,
        timeLabel: walkInTime,
        playerName: walkInName.trim(),
        phone: "Walk-in",
        status: "Confirmed",
        paymentMethod: "Card",
        amountLabel: "Walk-in",
        createdAt: "Just now",
      },
      ...prev,
    ]);
    setWalkInName("");
    setWalkInOpen(false);
  };

  const handleSwapMatchCourt = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? { ...m, court: m.court === "MARTA" ? "NILA" : "MARTA" }
          : m
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-paper-50 text-ink-900">
      {/* Desktop Sidebar with subtle court backdrop (Stitch AdminDashboard) */}
      <aside className="print:hidden relative overflow-hidden hidden lg:flex lg:w-64 lg:flex-col lg:justify-between bg-white border-r border-concrete-200 p-6 shrink-0">
        <img
          src="/images/courts/court-night-fence.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-[60%_48%] opacity-25"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/80 via-white/50 to-white/85"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col gap-8">
          <div className="flex items-center justify-between gap-2">
            <BrandLogo href="/" />
            <span className="rounded-[var(--radius-control)] bg-blue-700/10 text-blue-700 border border-blue-700/20 px-2 py-0.5 font-accent italic font-bold uppercase text-xs">
              Staff
            </span>
          </div>

          <nav aria-label="Admin sections" className="flex flex-col gap-1.5">
            {[
              { id: "schedule" as const, label: "Today's Schedule", icon: CalendarDays },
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
                  className="relative w-full flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-3.5 py-2.5 min-h-[44px] text-left cursor-pointer"
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-pill"
                      transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                      className="absolute inset-0 rounded-[var(--radius-control)] bg-navy-900"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 stroke-[1.75] ${
                        active ? "text-white" : "text-slate-600"
                      }`}
                    />
                    <span
                      className={`text-sm font-medium ${
                        active ? "text-white" : "text-ink-900"
                      }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="relative z-10 rounded-full bg-held-bg text-ink-900 px-2 py-0.5 text-xs font-mono tabular-nums">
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
          <Link href="/admin/login" className="text-slate-600 hover:text-red-600 py-1">
            Sign out
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="print:hidden lg:hidden bg-white border-b border-concrete-200 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <BrandLogo href="/" size="sm" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/hub" className="text-xs font-medium text-blue-700">
                Player Hub
              </Link>
            </div>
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
                className={`py-2 px-1.5 min-h-[44px] rounded-[var(--radius-control)] text-xs font-medium ${
                  tab === item.id
                    ? "bg-navy-900 text-white"
                    : "bg-paper-50 text-ink-900 border border-concrete-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6">
          {/* Page Header (hidden on print) */}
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
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setWalkInOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] bg-rally-400 text-cta-ink font-medium text-sm px-5 py-2.5 min-h-[44px] hover:brightness-95 active:scale-[0.97] cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>Log Walk-in</span>
              </button>
            </div>
          </div>

          {/* 3 Summary Cards (hidden on print) */}
          <section
            aria-label="Operations summary"
            className="print:hidden grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="bg-white border border-concrete-200 rounded-[var(--radius-card)] p-5">
              <p className="text-xs text-slate-600">Confirmed Bookings</p>
              <p className="font-accent italic font-bold text-3xl text-navy-900 tabular-nums mt-1">
                {bookings.filter((b) => b.status === "Confirmed").length}
              </p>
            </div>
            <div className="bg-white border border-concrete-200 rounded-[var(--radius-card)] p-5">
              <p className="text-xs text-slate-600">Pending Verification</p>
              <p className="font-accent italic font-bold text-3xl text-navy-900 tabular-nums mt-1">
                {pendingBookings.length}
              </p>
            </div>
            <div className="bg-white border border-concrete-200 rounded-[var(--radius-card)] p-5">
              <p className="text-xs text-slate-600">Operating Hours</p>
              <p className="font-mono text-base font-medium text-navy-900 tabular-nums mt-2">
                8:00 AM – 12:00 AM
              </p>
            </div>
          </section>

          {/* TAB 1: SCHEDULE */}
          {tab === "schedule" && (
            <section className="flex flex-col gap-4">
              <div className="bg-white border border-concrete-200 rounded-[var(--radius-card)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {SCHEDULE_DAYS.slice(0, 3).map((day, idx) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`px-3.5 py-2 min-h-[44px] rounded-[var(--radius-control)] border text-xs font-medium cursor-pointer ${
                        selectedDay === day
                          ? "bg-navy-900 text-white border-navy-900"
                          : "bg-paper-50 text-ink-900 border-concrete-200"
                      }`}
                    >
                      {idx === 0 ? `Today · ${day}` : day}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setBlockedDays((prev) => ({
                      ...prev,
                      [selectedDay]: !prev[selectedDay],
                    }))
                  }
                  className={`px-3.5 py-2 min-h-[44px] rounded-[var(--radius-control)] border text-xs font-medium cursor-pointer ${
                    blockedDays[selectedDay]
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-white text-navy-900 border-concrete-200 hover:border-red-600 hover:text-red-600"
                  }`}
                >
                  {blockedDays[selectedDay]
                    ? "Day Blocked (Click to Reopen)"
                    : "Block Whole Day"}
                </button>
              </div>

              <div className="bg-white border border-concrete-200 rounded-[var(--radius-card)] overflow-hidden">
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
                                <span className="text-xs text-slate-600">Blocked</span>
                              ) : martaBooking ? (
                                <span className="inline-flex items-center gap-2 text-xs font-medium text-navy-900">
                                  <span className="px-2 py-0.5 rounded bg-navy-900 text-white">
                                    {martaBooking.status}
                                  </span>
                                  <span>{martaBooking.playerName}</span>
                                </span>
                              ) : (
                                <span className="text-xs text-slate-600">Available</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {blockedDays[selectedDay] ? (
                                <span className="text-xs text-slate-600">Blocked</span>
                              ) : nilaBooking ? (
                                <span className="inline-flex items-center gap-2 text-xs font-medium text-navy-900">
                                  <span className="px-2 py-0.5 rounded bg-navy-900 text-white">
                                    {nilaBooking.status}
                                  </span>
                                  <span>{nilaBooking.playerName}</span>
                                </span>
                              ) : (
                                <span className="text-xs text-slate-600">Available</span>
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
            <section className="bg-white border border-concrete-200 rounded-[var(--radius-card)] divide-y divide-concrete-200">
              {bookings.map((b) => (
                <div
                  key={b.reference}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-medium text-navy-900">
                        {b.reference}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded font-medium ${
                          b.status === "Confirmed"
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
                      {b.dateLabel} · {b.timeLabel} · {b.amountLabel}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {b.status === "Pending Verification" && (
                      <button
                        type="button"
                        onClick={() => handleConfirmPayment(b.reference)}
                        className="rounded-[var(--radius-control)] bg-navy-900 text-white text-xs font-medium px-4 py-2 min-h-[40px] hover:bg-blue-700 cursor-pointer"
                      >
                        Confirm Payment
                      </button>
                    )}
                    {b.status !== "Cancelled" && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(b)}
                        className="rounded-[var(--radius-control)] border border-red-600 text-red-600 text-xs font-medium px-4 py-2 min-h-[40px] hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* TAB 3: TOURNAMENT BRACKET + PRINT MATCH SHEET (Section 9) */}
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
                  className="inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-navy-900 text-white text-sm font-medium px-4 py-2.5 min-h-[44px] hover:bg-blue-700 cursor-pointer"
                >
                  <Printer className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>Print Match Sheet (A4)</span>
                </button>
              </div>

              {/* Printable Sheet Container */}
              <div className="bg-white border border-concrete-200 rounded-[var(--radius-card)] p-6 flex flex-col gap-6 print:border-0 print:p-0">
                <div className="flex items-center justify-between border-b-2 border-red-600 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display italic text-xl text-navy-900">
                      Martila&apos;s Pickleball Court by Margal
                    </span>
                  </div>
                  <span className="font-accent italic font-bold uppercase text-sm text-navy-900">
                    Tournament Match Sheet · {selectedDay}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {matches.map((m) => (
                    <motion.div
                      key={m.id}
                      layout
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      className="border border-navy-900 rounded-[var(--radius-control)] p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between border-b border-concrete-200 pb-2">
                        <span className="font-accent italic font-bold text-lg text-navy-900">
                          Match {m.matchNumber} · {m.round}
                        </span>
                        <span
                          className={`font-accent italic font-bold uppercase text-xs px-2 py-0.5 rounded border ${
                            m.court === "MARTA"
                              ? "border-blue-700 text-blue-700"
                              : "border-red-600 text-red-600 bg-red-600/5"
                          }`}
                        >
                          {m.court}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-ink-900 font-medium">{m.teamA}</span>
                          <span className="w-10 h-7 border border-navy-900 inline-block" />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-ink-900 font-medium">{m.teamB}</span>
                          <span className="w-10 h-7 border border-navy-900 inline-block" />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSwapMatchCourt(m.id)}
                        className="print:hidden mt-1 inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-concrete-200 text-xs font-medium text-navy-900 py-2 hover:border-navy-900 cursor-pointer"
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

          {/* TAB 4: RATES & VENUE */}
          {tab === "settings" && (
            <section className="bg-white border border-concrete-200 rounded-[var(--radius-card)] p-6 flex flex-col gap-4">
              <h2 className="font-display text-2xl text-navy-900">
                Venue &amp; Rate Placeholders
              </h2>
              <p className="text-sm text-slate-600">
                All rate and contact values are centralized in{" "}
                <code className="font-mono text-xs bg-paper-50 px-1.5 py-0.5 rounded">
                  src/config/venue.ts
                </code>{" "}
                until owner confirmation.
              </p>
              <dl className="divide-y divide-concrete-200 border-y border-concrete-200 text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-600">MARTA (Court 1)</dt>
                  <dd className="font-medium text-navy-900">
                    {VENUE_CONFIG.rates.martaPerBlock}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-600">NILA (Court 2)</dt>
                  <dd className="font-medium text-navy-900">
                    {VENUE_CONFIG.rates.nilaPerBlock}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-600">Both courts (MARTA + NILA)</dt>
                  <dd className="font-medium text-navy-900">
                    {VENUE_CONFIG.rates.bothCourtsPerBlock}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-600">Contact</dt>
                  <dd className="font-medium text-navy-900">
                    {VENUE_CONFIG.contact.phone} · {VENUE_CONFIG.contact.email}
                  </dd>
                </div>
              </dl>
            </section>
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
              className="fixed inset-0 bg-navy-900/40"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="walkin-title"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="relative z-10 w-full max-w-md bg-white border border-concrete-200 rounded-[var(--radius-card)] p-6 shadow-xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-concrete-200">
                <h2 id="walkin-title" className="font-display text-xl text-navy-900">
                  Log Walk-in
                </h2>
                <button
                  type="button"
                  onClick={() => setWalkInOpen(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded text-slate-600 hover:bg-paper-50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleAddWalkIn} className="mt-4 flex flex-col gap-4">
                <div>
                  <label htmlFor="walkin-name" className="text-sm font-medium text-navy-900 block mb-1">
                    Player or group name
                  </label>
                  <input
                    id="walkin-name"
                    type="text"
                    required
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    placeholder="e.g. Walk-in Group"
                    className="w-full rounded-[var(--radius-control)] border border-concrete-200 px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="walkin-court" className="text-sm font-medium text-navy-900 block mb-1">
                      Court
                    </label>
                    <select
                      id="walkin-court"
                      value={walkInCourt}
                      onChange={(e) =>
                        setWalkInCourt(e.target.value as "MARTA" | "NILA")
                      }
                      className="w-full rounded-[var(--radius-control)] border border-concrete-200 px-3 py-2.5 text-sm bg-white"
                    >
                      <option value="MARTA">MARTA</option>
                      <option value="NILA">NILA</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="walkin-time" className="text-sm font-medium text-navy-900 block mb-1">
                      Time block
                    </label>
                    <select
                      id="walkin-time"
                      value={walkInTime}
                      onChange={(e) => setWalkInTime(e.target.value)}
                      className="w-full rounded-[var(--radius-control)] border border-concrete-200 px-3 py-2.5 text-sm bg-white"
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
                  className="rounded-[var(--radius-control)] bg-rally-400 text-ink-900 font-medium text-sm py-2.5 min-h-[44px] hover:brightness-95 cursor-pointer"
                >
                  Save walk-in
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Destructive Cancellation Confirmation Modal (Section 7.1) */}
      <AnimatePresence>
        {cancelTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCancelTarget(null)}
              className="fixed inset-0 bg-navy-900/40"
            />
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="cancel-title"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="relative z-10 w-full max-w-md bg-white border border-concrete-200 rounded-[var(--radius-card)] p-6 shadow-xl flex flex-col gap-4"
            >
              <h2 id="cancel-title" className="font-display text-xl text-navy-900">
                Cancel booking {cancelTarget.reference}?
              </h2>
              <p className="text-sm text-slate-600">
                This marks {cancelTarget.playerName}&apos;s slot ({cancelTarget.court} ·{" "}
                {cancelTarget.dateLabel} {cancelTarget.timeLabel}) as cancelled.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  className="rounded-[var(--radius-control)] border border-navy-900 text-navy-900 text-sm font-medium px-4 py-2 min-h-[40px] cursor-pointer"
                >
                  Keep booking
                </button>
                <button
                  type="button"
                  onClick={handleCancelBooking}
                  className="rounded-[var(--radius-control)] bg-red-600 text-white text-sm font-medium px-4 py-2 min-h-[40px] hover:brightness-95 cursor-pointer"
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
