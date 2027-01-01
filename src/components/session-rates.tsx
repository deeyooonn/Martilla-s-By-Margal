"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { RateSchedule } from "@/config/venue";
import { formatRate } from "@/lib/rates";

export function SessionRates({ schedule }: { schedule: RateSchedule }) {
  const [period, setPeriod] = useState<"weekday" | "weekend">("weekday");
  const bands = [`${period}Day`, `${period}Night`] as const;
  const hasMissingPrices = bands.some((band) =>
    Object.values(schedule.prices[band]).some((price) => price === null),
  );
  const nightHour = schedule.nightStartsAt;

  return <section className="surface-panel p-4 sm:p-6" aria-labelledby="session-rates-title">
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
      <h2 id="session-rates-title" className="font-display text-2xl text-navy-900">Session rates</h2>
      <p className="text-sm text-slate-600">Per 2-hour session</p>
    </div>

    <div role="group" aria-label="Rate days" className="mb-5 inline-flex rounded-control border border-concrete-200 p-1">
      {(["weekday", "weekend"] as const).map((option) => <button key={option} type="button"
        aria-pressed={period === option} aria-controls="session-rate-table" onClick={() => setPeriod(option)}
        className={`min-h-11 rounded-control px-5 text-sm font-medium ${period === option ? "bg-navy-900 text-paper-50" : "text-slate-600 hover:bg-paper-50"}`}>
        {option === "weekday" ? "Weekday" : "Weekend"}
      </button>)}
    </div>

    <table id="session-rate-table" className="w-full table-fixed text-left text-sm">
      <caption className="sr-only">{period === "weekday" ? "Weekday" : "Weekend"} rates per 2-hour session</caption>
      <thead>
        <tr className="border-b border-concrete-200 text-slate-600">
          <th scope="col" className="w-[42%] pb-3 font-medium">Court</th>
          <th scope="col" className="pb-3 text-center font-medium">Day</th>
          <th scope="col" className="pb-3 text-center font-medium">Night</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-concrete-200">
        {(["MARTA", "NILA", "BOTH"] as const).map((court) => <tr key={court}>
          <th scope="row" className="py-4 pr-2">
            <span className={`block font-accent text-lg font-bold italic ${court === "MARTA" ? "text-blue-700" : court === "NILA" ? "text-red-600" : "text-navy-900"}`}>
              {court === "BOTH" ? "MARTA + NILA" : court}
            </span>
            <span className="block text-xs font-normal text-slate-600">{court === "BOTH" ? "Both courts" : court === "MARTA" ? "Court 1" : "Court 2"}</span>
          </th>
          {bands.map((band) => <td key={band} className="py-4 text-center tabular-nums">
            {schedule.prices[band][court] === null ? <span aria-label="To be announced">?</span> : formatRate(schedule.prices[band][court])}
          </td>)}
        </tr>)}
      </tbody>
    </table>
    <p className="mt-4 text-xs leading-relaxed text-slate-600">
      {period === "weekday" ? "Monday to Friday." : "Saturday & Sunday."} Rates follow your session start time.
      {nightHour !== null && <> Later rates start at {nightHour % 12 || 12}:00 {nightHour >= 12 ? "PM" : "AM"}.</>}
      {hasMissingPrices && <span className="mt-1 block">? Rates to be announced.</span>}
    </p>

    <p className="mt-4 text-sm text-slate-600">Every two-hour court rental includes 30 free minutes of ball machine use.</p>
    <p className="mt-2 text-xs text-slate-600">Open play rates per hour per court: 8 AM to 12 PM PHP 200; 1 PM to 6 PM PHP 250; 6 PM to midnight PHP 300. Contact staff for open play arrangements.</p>
    <div className="mt-5 border-t border-concrete-200 pt-4">
      <Link href="/hub" className="landing-text-link inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
        View available sessions <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  </section>;
}
