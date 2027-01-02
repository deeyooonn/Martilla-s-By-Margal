import type { BookingRecord } from "@/data/mock-schedule";
import type { VenueSettingsState } from "@/lib/store";

export type PublicBooking = Pick<BookingRecord, "reference" | "court" | "dateLabel" | "timeLabel" | "status" | "paymentExpiresAt" | "statusReason" | "amountLabel" | "paymentMethod" | "kind"> & { paymentReview?: boolean };

export function toPublicBooking(booking: BookingRecord, _settings?: VenueSettingsState): PublicBooking {
  const { reference, court, dateLabel, timeLabel, status, paymentExpiresAt, statusReason, amountLabel, paymentMethod, kind } = booking;
  return { reference, court, dateLabel, timeLabel, status, paymentExpiresAt, statusReason, amountLabel, paymentMethod, kind, paymentReview: Boolean(booking.checkout?.review) };
}
