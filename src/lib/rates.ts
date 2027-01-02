import { VENUE_CONFIG, type CourtId, type RateBand, type RateSchedule } from "@/config/venue";
import { isVenueDate, timeRange } from "@/lib/venue-time";

export function quoteRate(schedule: RateSchedule, court: CourtId, date: string, time: string) {
  const index = VENUE_CONFIG.timeBlocks.indexOf(time);
  if (!isVenueDate(date) || index < 0 || schedule.nightStartsAt === null) return null;
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const weekend = weekday === 0 || weekday === 6;
  // A session uses the band in effect at its start, in Manila local time.
  const night = 8 + index * VENUE_CONFIG.slotDurationHours >= schedule.nightStartsAt;
  const band: RateBand = `${weekend ? "weekend" : "weekday"}${night ? "Night" : "Day"}`;
  const amount = schedule.prices[band][court];
  return amount === null ? null : { amount, band, currency: "PHP" as const };
}

export function formatRate(amount: number | null | undefined) {
  return amount == null ? "To be announced" : new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 2 }).format(amount);
}

export function validRateSchedule(value: unknown): value is RateSchedule {
  if (!value || typeof value !== "object") return false;
  const candidate = value as RateSchedule;
  if (candidate.nightStartsAt !== null && (!Number.isInteger(candidate.nightStartsAt) || candidate.nightStartsAt < 8 || candidate.nightStartsAt > 22)) return false;
  return ["weekdayDay", "weekdayNight", "weekendDay", "weekendNight"].every((band) =>
    ["MARTA", "NILA", "BOTH"].every((court) => {
      const amount = candidate.prices?.[band as RateBand]?.[court as CourtId];
      return amount === null || (typeof amount === "number" && Number.isFinite(amount) && amount > 0 && amount <= 100000 && Math.abs(amount * 100 - Math.round(amount * 100)) < 0.000001);
    })
  );
}

export function openPlayRate(time: string) {
  const [hour] = timeRange(time);
  if (hour >= 8 && hour < 12) return 200;
  if (hour >= 13 && hour < 18) return 250;
  if (hour >= 18 && hour < 24) return 300;
  return null;
}
