import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RATE_BANDS, type RateSchedule } from "@/config/venue";
import { formatRate } from "@/lib/rates";

export function SessionRates({ schedule }: { schedule: RateSchedule }) {
  const hasPrices = Object.values(schedule.prices).some((prices) =>
    Object.values(prices).some((price) => price !== null),
  );
  const hasMissingPrices = Object.values(schedule.prices).some((prices) =>
    Object.values(prices).some((price) => price === null),
  );
  const nightHour = schedule.nightStartsAt;

  return <section className="surface-panel p-4 sm:p-6" aria-labelledby="session-rates-title">
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
      <h2 id="session-rates-title" className="font-display text-2xl text-navy-900">Session rates</h2>
      <p className="text-sm text-slate-600">Per 2-hour session</p>
    </div>

    {hasPrices ? <>
      <table className="w-full table-fixed text-left text-xs sm:text-sm">
        <caption className="sr-only">Court prices by weekday, weekend, day and night</caption>
        <thead>
          <tr className="border-b border-concrete-200">
            <th scope="col" className="w-[28%] pb-3 font-medium">Session</th>
            <th scope="col" className="pb-3 text-right font-accent text-lg font-bold italic text-blue-700">MARTA</th>
            <th scope="col" className="pb-3 text-right font-accent text-lg font-bold italic text-red-600">NILA</th>
            <th scope="col" className="pb-3 text-right font-medium"><span className="block font-accent text-sm font-bold italic sm:text-lg">MARTA + NILA</span><span className="text-xs font-normal text-slate-600">Both courts</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-concrete-200">
          {RATE_BANDS.map((band) => <tr key={band.id}>
            <th scope="row" className="py-3 pr-2 font-medium">{band.label.replace(" / ", " · ")}</th>
            {(["MARTA", "NILA", "BOTH"] as const).map((court) => <td key={court} className="py-3 text-right tabular-nums">
              {schedule.prices[band.id][court] === null ? <span aria-label="To be announced">—</span> : formatRate(schedule.prices[band.id][court])}
            </td>)}
          </tr>)}
        </tbody>
      </table>
      <p className="mt-4 text-xs leading-relaxed text-slate-600">
        Weekends: Saturday &amp; Sunday. Rates follow your session start time.
        {nightHour !== null && <> Night rates start at {nightHour % 12 || 12}:00 {nightHour >= 12 ? "PM" : "AM"}.</>}
        {hasMissingPrices && <> — To be announced.</>}
      </p>
    </> : <p className="text-sm text-slate-600">Rates to be announced.</p>}

    <div className="mt-5 border-t border-concrete-200 pt-4">
      <Link href="/hub" className="landing-text-link inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
        View available sessions <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  </section>;
}
