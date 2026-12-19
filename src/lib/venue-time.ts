import { VENUE_CONFIG } from "@/config/venue";

export const VENUE_TIME_ZONE = "Asia/Manila";

const venueDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: VENUE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const venueHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: VENUE_TIME_ZONE,
  hour: "2-digit",
  hourCycle: "h23",
});

export const venueClock = new Intl.DateTimeFormat("en-PH", {
  timeZone: VENUE_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

const dayLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function getVenueDate(now: Date) {
  return venueDate.format(now);
}

export function isVenueDate(day: unknown): day is string {
  if (typeof day !== "string" || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

export function getVenueDays(now: Date) {
  const firstDay = new Date(getVenueDate(now) + "T00:00:00Z");
  return Array.from({ length: 7 }, (_, index) =>
    new Date(firstDay.getTime() + index * 86_400_000).toISOString().slice(0, 10)
  );
}

export function formatVenueDay(day: string) {
  return isVenueDate(day)
    ? dayLabel.format(new Date(`${day}T00:00:00Z`))
    : day;
}

export function getBlockPhase(day: string, timeLabel: string, now: Date) {
  const today = getVenueDate(now);
  if (day < today) return "past";
  if (day > today) return "future";

  const index = VENUE_CONFIG.timeBlocks.indexOf(timeLabel);
  const start = 8 + index * VENUE_CONFIG.slotDurationHours;
  const hour = Number(venueHour.format(now));
  if (hour < start) return "future";
  return hour < start + VENUE_CONFIG.slotDurationHours ? "current" : "past";
}

/** New public requests close when the preceding two-hour session starts. */
export function isBookingClosed(day: string, timeLabel: string, now: Date) {
  const index = VENUE_CONFIG.timeBlocks.indexOf(timeLabel);
  if (!isVenueDate(day) || index < 0 || !Number.isFinite(now.getTime())) return true;
  const hour = 8 + index * VENUE_CONFIG.slotDurationHours;
  const start = Date.parse(`${day}T${String(hour).padStart(2, "0")}:00:00+08:00`);
  return now.getTime() >= start - VENUE_CONFIG.bookingCutoffMinutes * 60_000;
}
