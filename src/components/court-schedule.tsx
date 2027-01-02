"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useMotionTokens, useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { VENUE_CONFIG, type CourtId } from "@/config/venue";
import type { ScheduleSlot } from "@/data/mock-schedule";
import { ScheduleDatePicker } from "@/components/schedule-date-picker";
import { courtSlotStatus } from "@/lib/slot-availability";
import { getBlockPhase, isBookingClosed } from "@/lib/venue-time";

const choices = [
  { id: "MARTA", label: "MARTA", detail: "Court 1", color: "text-blue-700" },
  { id: "NILA", label: "NILA", detail: "Court 2", color: "text-court-red" },
  { id: "BOTH", label: "MARTA + NILA", detail: "Both courts", color: "text-navy-900" },
] as const;

function CourtDrawing({ both }: { both: boolean }) {
  return <svg viewBox={both ? "0 0 240 130" : "0 0 160 130"} className="h-24 w-full sm:h-32" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    {(both ? [10, 130] : [30]).map((x) => <g key={x} transform={`translate(${x} 10)`}>
      <rect width="100" height="110" rx="3" fill="currentColor" fillOpacity="0.04" />
      <path d="M0 38h100M0 72h100M50 0v38M50 72v38" opacity="0.55" />
      <path d="M-4 55h108" strokeDasharray="3 3" />
    </g>)}
  </svg>;
}

interface CourtScheduleProps {
  court: CourtId | null;
  onCourtChange: (court: CourtId | null) => void;
  date: string;
  today: string;
  onDateChange: (date: string) => void;
  now: Date | null;
  slots: ScheduleSlot[];
  loading: boolean;
  failed: boolean;
  blocked: boolean;
  onRetry: () => void;
  onBook: (time: string, court: CourtId, kind?: "open-play") => void;
}

export function CourtSchedule({ court, onCourtChange, date, today, onDateChange, now, slots, loading, failed, blocked, onRetry, onBook }: CourtScheduleProps) {
  const [openPlayOnly, setOpenPlayOnly] = useState(false);
  const reduce = useShouldReduceMotion();
  const tokens = useMotionTokens();
  const title = useRef<HTMLHeadingElement>(null);
  const previousCourt = useRef(court);
  const cards = useRef<Partial<Record<CourtId, HTMLButtonElement | null>>>({});

  useEffect(() => {
    if (previousCourt.current !== court) {
      if (court) title.current?.focus();
      else if (previousCourt.current) cards.current[previousCourt.current]?.focus();
    }
    previousCourt.current = court;
  }, [court]);

  const canRequestOpenPlay = (time: string, status: string) => court !== "BOTH" && status === "Open play" && !!now && !isBookingClosed(date, time, now);
  const times = court ? VENUE_CONFIG.timeBlocks.map((time) => ({
    time,
    status: courtSlotStatus(slots, court, time, now && date ? getBlockPhase(date, time, now) : "past", blocked, !now || isBookingClosed(date, time, now)),
  })).filter(slot => !openPlayOnly || slot.status.startsWith("Open play")) : [];

  return <section className="mx-auto max-w-5xl py-2 sm:py-6" aria-labelledby="court-booking-title">
    <div className="mb-5 inline-flex flex-wrap gap-1 rounded-control border border-concrete-200 bg-surface p-1" aria-label="Booking type" role="group">
      <button type="button" aria-pressed={!openPlayOnly} onClick={() => setOpenPlayOnly(false)} className={!openPlayOnly ? "workspace-action" : "text-action"}>Court booking</button>
      <button type="button" aria-pressed={openPlayOnly} onClick={() => { if (court === "BOTH") onCourtChange(null); setOpenPlayOnly(true); }} className={openPlayOnly ? "workspace-action" : "text-action"}>Open play</button>
    </div>
    {openPlayOnly && <p className="mb-5 text-sm text-slate-600">Choose a court and request a listed open play session. Ask staff about walk-in availability.</p>}
    {court ? <>
      <button type="button" onClick={() => onCourtChange(null)} className="text-action mb-5 gap-2 px-0 text-slate-600">
        <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" /> Back to courts
      </button>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`mb-2 font-accent text-lg font-bold italic ${choices.find((choice) => choice.id === court)?.color}`}>
            {court === "BOTH" ? "MARTA + NILA" : court}
          </p>
          <h1 ref={title} tabIndex={-1} id="court-booking-title" className="font-display text-3xl tracking-tight sm:text-4xl">Choose a time</h1>
        </div>
        <p className="text-sm text-slate-600">{VENUE_CONFIG.slotDurationHours}-hour sessions</p>
      </div>
      <div className="mb-6 rounded-card bg-surface p-4">
        <ScheduleDatePicker date={date} today={today} onChange={onDateChange} />
        <p className="mt-3 text-xs text-slate-600">Booking only · No walk-ins. Bookings close {VENUE_CONFIG.bookingCutoffMinutes / 60} hour{VENUE_CONFIG.bookingCutoffMinutes === 60 ? "" : "s"} before each session starts.</p>
      </div>
      <div aria-busy={loading}>
        {loading ? <p role="status" className="py-8 text-sm text-slate-600">Checking times…</p>
          : failed ? <div className="rounded-card bg-surface p-6">
            <p role="alert" className="text-sm text-slate-600">Couldn’t load times.</p>
            <button type="button" className="text-action mt-2 px-0" onClick={onRetry}>Try again</button>
          </div> : <>
            {!times.some((slot) => slot.status === "Available" || canRequestOpenPlay(slot.time, slot.status)) && <p role="status" className="mb-4 text-sm text-slate-600">{openPlayOnly ? "No open play times available to request. Try another date or ask staff about walk-ins." : "No times available. Choose another date."}</p>}
            <motion.div key={`${court}-${date}`} initial={reduce ? false : { opacity: 0.6 }} animate={{ opacity: 1 }} transition={tokens.transition.fade}
              className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={`${court === "BOTH" ? "Both courts" : court} times`}>
              {times.map(({ time, status }) => <motion.button key={time} type="button" disabled={status !== "Available" && !canRequestOpenPlay(time, status)}
                data-status={status} aria-label={`${time}, ${court === "BOTH" ? (["MARTA", "NILA"] as const).map((name) => `${name}: ${courtSlotStatus(slots, name, time, now && date ? getBlockPhase(date, time, now) : "past", blocked, !now || isBookingClosed(date, time, now))}`).join(", ") : status}`} onClick={() => onBook(time, court, status === "Open play" ? "open-play" : undefined)}
                whileTap={reduce ? undefined : { scale: 0.98 }} transition={tokens.spring.press}
                className="booking-time flex min-h-28 flex-col items-start justify-between gap-4 rounded-card p-4 text-left text-navy-900 disabled:cursor-not-allowed">
                <span className="text-sm font-medium tabular-nums leading-relaxed">{time.replace(" to ", " – ")}</span>
                <span className="flex w-full flex-col gap-2">
                  {court === "BOTH" ? (["MARTA", "NILA"] as const).map((name) => {
                    const individual = courtSlotStatus(slots, name, time, now && date ? getBlockPhase(date, time, now) : "past", blocked, !now || isBookingClosed(date, time, now));
                    return <span key={name} className="flex flex-wrap items-center justify-between gap-1 text-xs"><span className="font-accent font-bold italic">{name}</span><span className="slot-status rounded px-2 py-1" data-status={individual}>{individual}</span></span>;
                  }) : <span className="slot-status self-start rounded px-2 py-1 text-xs font-medium" data-status={status}>{status}</span>}
                  {status === "Available" && <span className="flex items-center justify-between text-xs">Book this time<ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" /></span>}
                  {status === "Vacant" && <span className="text-xs">Booking closed · No walk-ins</span>}
                  {status === "Booking closed" && <span className="text-xs">{VENUE_CONFIG.bookingCutoffMinutes / 60}-hour booking cutoff</span>}
                  {status.startsWith("Open play") && <span className="text-xs">{canRequestOpenPlay(time, status) ? "Request open play" : "Ask staff about walk-in availability"}</span>}
                </span>
              </motion.button>)}
            </motion.div>
          </>}
      </div>
    </> : <>
      <h1 id="court-booking-title" className="mb-8 font-display text-3xl tracking-tight sm:text-4xl">Choose a court</h1>
      <div className="grid gap-5 sm:grid-cols-3 sm:gap-6">
        {choices.filter(choice => !openPlayOnly || choice.id !== "BOTH").map((choice) => <motion.button key={choice.id} type="button" ref={(node) => { cards.current[choice.id] = node; }}
          onClick={() => onCourtChange(choice.id)} aria-label={`Choose ${choice.id === "BOTH" ? "both courts" : choice.label}`}
          data-court={choice.id}
          whileHover={reduce ? undefined : { y: -4 }}
          whileTap={reduce ? undefined : { scale: 0.98, y: 0 }} transition={tokens.spring.press}
          className="court-flashcard group flex cursor-pointer items-center gap-5 rounded-card p-5 text-left sm:min-h-80 sm:flex-col sm:items-stretch sm:justify-between sm:p-6">
          <span className={`w-24 shrink-0 sm:my-5 sm:w-full ${choice.color}`}><CourtDrawing both={choice.id === "BOTH"} /></span>
          <span className="flex w-full items-end justify-between gap-2 sm:border-t sm:border-concrete-200 sm:pt-5">
            <span>
              <span className={`block font-accent text-2xl font-bold italic ${choice.color}`}>{choice.label}</span>
              <span className="mt-1 block text-sm text-slate-600">{choice.detail}</span>
            </span>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-concrete-200 bg-surface text-navy-900">
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </span>
        </motion.button>)}
      </div>
    </>}
  </section>;
}
