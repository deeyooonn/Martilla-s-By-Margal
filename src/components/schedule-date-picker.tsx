"use client";

import { useId } from "react";
import { isVenueDate } from "@/lib/venue-time";

export function ScheduleDatePicker({ date, today, onChange }: { date: string; today: string; onChange: (date: string) => void }) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <label htmlFor={id} className="text-sm font-medium text-navy-900">Schedule date</label>
      <input
        id={id}
        type="date"
        value={date}
        disabled={!today}
        onChange={(event) => {
          const value = event.currentTarget.value;
          if (isVenueDate(value)) onChange(value);
          else if (value === "") onChange(today);
        }}
        className="min-h-11 min-w-0 rounded-control border border-concrete-200 bg-paper-50 px-2.5 text-sm text-ink-900"
      />
      <button type="button" className="outline-action" disabled={!today || date === today} onClick={() => onChange(today)}>
        Today
      </button>
    </div>
  );
}
