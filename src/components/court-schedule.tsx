"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { useMotionTokens, useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { VENUE_CONFIG, type CourtId } from "@/config/venue";
import type { ScheduleSlot } from "@/data/mock-schedule";
import { ScheduleDatePicker } from "@/components/schedule-date-picker";
import { courtSlotStatus } from "@/lib/slot-availability";
import { getBlockPhase } from "@/lib/venue-time";

const choices = [
  { id: "MARTA", label: "MARTA", detail: "Court 1", color: "text-blue-700" },
  { id: "NILA", label: "NILA", detail: "Court 2", color: "text-red-600 dark:text-red-400" },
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
  onBook: (time: string, court: CourtId) => void;
}

export function CourtSchedule({ court, onCourtChange, date, today, onDateChange, now, slots, loading, failed, blocked, onRetry, onBook }: CourtScheduleProps) {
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

  const times = court ? VENUE_CONFIG.timeBlocks.map((time) => ({
    time,
    status: courtSlotStatus(slots, court, time, now && date ? getBlockPhase(date, time, now) : "past", blocked),
  })) : [];

  return <section className="mx-auto max-w-5xl py-2 sm:py-6" aria-labelledby="court-booking-title">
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
      </div>
      <div aria-busy={loading}>
        {loading ? <p role="status" className="py-8 text-sm text-slate-600">Checking times…</p>
          : failed ? <div className="rounded-card bg-surface p-6">
            <p role="alert" className="text-sm text-slate-600">Couldn’t load times.</p>
            <button type="button" className="text-action mt-2 px-0" onClick={onRetry}>Try again</button>
          </div> : <>
            {!times.some((slot) => slot.status === "Available") && <p role="status" className="mb-4 text-sm text-slate-600">No times available. Choose another date.</p>}
            <motion.div key={`${court}-${date}`} initial={reduce ? false : { opacity: 0.6 }} animate={{ opacity: 1 }} transition={tokens.transition.fade}
              className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={`${court === "BOTH" ? "Both courts" : court} times`}>
              {times.map(({ time, status }) => <motion.button key={time} type="button" disabled={status !== "Available"}
                aria-label={`${time}, ${status}`} onClick={() => onBook(time, court)}
                whileTap={reduce ? undefined : { scale: 0.98 }} transition={tokens.spring.press}
                className="booking-time flex min-h-28 flex-col items-start justify-between gap-4 rounded-card bg-surface p-4 text-left text-navy-900 transition-colors hover:bg-action-hover disabled:cursor-not-allowed disabled:bg-concrete-200/35 disabled:text-slate-600">
                <span className="text-sm font-medium tabular-nums leading-relaxed">{time.replace(" to ", " – ")}</span>
                {status === "Available" ? <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" className="self-end" /> : <span className="text-xs">{status}</span>}
              </motion.button>)}
            </motion.div>
          </>}
      </div>
    </> : <>
      <h1 id="court-booking-title" className="mb-8 font-display text-3xl tracking-tight sm:text-4xl">Choose a court</h1>
      <div className="grid gap-5 sm:grid-cols-3 sm:gap-6">
        {choices.map((choice) => <motion.button key={choice.id} type="button" ref={(node) => { cards.current[choice.id] = node; }}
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
