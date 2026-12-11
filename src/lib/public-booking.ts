import type { BookingRecord } from "@/data/mock-schedule";

export type PublicBooking = Pick<
  BookingRecord,
  "reference" | "court" | "dateLabel" | "timeLabel" | "status"
>;

export function toPublicBooking({ reference, court, dateLabel, timeLabel, status }: BookingRecord): PublicBooking {
  return { reference, court, dateLabel, timeLabel, status };
}
