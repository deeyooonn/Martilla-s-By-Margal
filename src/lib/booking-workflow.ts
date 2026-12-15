import type { BookingRecord, ScheduleSlot } from "@/data/mock-schedule";
import type { DatabaseState } from "@/lib/store";
import { VENUE_CONFIG } from "@/config/venue";
import { getBlockPhase, isVenueDate } from "@/lib/venue-time";

export function setOpenPlay(db: DatabaseState, input: { court: string; dateLabel: string; timeLabel: string; enabled: boolean }, now = new Date()): { ok: boolean; error?: string } {
  if (!input || !["MARTA", "NILA", "BOTH"].includes(input.court) || !isVenueDate(input.dateLabel) || !VENUE_CONFIG.timeBlocks.includes(input.timeLabel) || typeof input.enabled !== "boolean") {
    return { ok: false, error: "Choose a valid court, date and time." };
  }
  if (getBlockPhase(input.dateLabel, input.timeLabel, now) === "past" || (input.enabled && db.blockedDays[input.dateLabel])) {
    return { ok: false, error: "This time is closed or has already ended." };
  }
  const courts: Array<"MARTA" | "NILA"> = input.court === "BOTH" ? ["MARTA", "NILA"] : [input.court as "MARTA" | "NILA"];
  const matches = (slot: ScheduleSlot) => slot.dateLabel === input.dateLabel && slot.timeLabel === input.timeLabel && courts.includes(slot.court);
  if (input.enabled && (db.slots.some((slot) => matches(slot) && slot.status !== "Available" && slot.status !== "Open play") || db.bookings.some((booking) => booking.dateLabel === input.dateLabel && booking.timeLabel === input.timeLabel && (booking.court === "BOTH" || courts.includes(booking.court)) && (booking.status === "Confirmed" || booking.status === "Awaiting Payment")))) {
    return { ok: false, error: "A selected court is already booked, held or unavailable." };
  }
  db.slots = db.slots.filter((slot) => !(matches(slot) && (slot.status === "Open play" || (input.enabled && slot.status === "Available"))));
  if (input.enabled) for (const court of courts) db.slots.push({ id: `${input.dateLabel}-${court}-${VENUE_CONFIG.timeBlocks.indexOf(input.timeLabel)}`, dateLabel: input.dateLabel, timeLabel: input.timeLabel, court, status: "Open play" });
  return { ok: true };
}

export function overlaps(a: BookingRecord, b: BookingRecord) {
  return a.dateLabel === b.dateLabel && a.timeLabel === b.timeLabel && (a.court === "BOTH" || b.court === "BOTH" || a.court === b.court);
}
export function awaitingApproval(booking: BookingRecord) {
  return booking.status === "Pending Approval" || booking.status === "Pending Verification";
}
export function oldestFirst(a: BookingRecord, b: BookingRecord) {
  return (a.queueOrder ?? 0) - (b.queueOrder ?? 0) || (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0) || a.reference.localeCompare(b.reference);
}
export function expireHolds(db: DatabaseState, now = new Date()) {
  for (const booking of db.bookings) {
    // Never release a court while its hosted checkout could still take payment.
    if (booking.checkout && !booking.checkout.closed) continue;
    if (booking.status === "Awaiting Payment" && (!booking.paymentExpiresAt || !Number.isFinite(Date.parse(booking.paymentExpiresAt)) || Date.parse(booking.paymentExpiresAt) <= now.getTime())) {
      booking.status = "Expired";
      booking.statusReason = "The payment deadline passed. Your hold expired and the slot is available for another request.";
      db.slots = db.slots.filter((slot) => slot.reference !== booking.reference);
    }
  }
}
export function occupy(db: DatabaseState, booking: BookingRecord, status: ScheduleSlot["status"]) {
  const courts = booking.court === "BOTH" ? ["MARTA", "NILA"] as const : [booking.court];
  db.slots = db.slots.filter((slot) => !(slot.dateLabel === booking.dateLabel && slot.timeLabel === booking.timeLabel && courts.includes(slot.court)));
  for (const court of courts) db.slots.push({ id: `${booking.dateLabel}-${court}-${VENUE_CONFIG.timeBlocks.indexOf(booking.timeLabel)}`, dateLabel: booking.dateLabel, timeLabel: booking.timeLabel, court, status, reference: booking.reference, bookedBy: booking.playerName });
}
export function resolveCompetingRequests(db: DatabaseState, winner: BookingRecord) {
  for (const booking of db.bookings) {
    if (booking.reference !== winner.reference && awaitingApproval(booking) && overlaps(booking, winner)) {
      booking.status = "Declined";
      booking.statusReason = "Another request for this court, date and time was confirmed. No payment was requested from you. Please choose another slot.";
    }
  }
}
export function updateBooking(db: DatabaseState, reference: string, action: "accept" | "confirm" | "cancel", now = new Date()): { ok: boolean; error?: string } {
  expireHolds(db, now);
  const target = db.bookings.find((booking) => booking.reference === reference);
  if (!target) return { ok: false, error: "Booking not found." };
  if (action === "cancel") {
    if (target.checkout && !target.checkout.closed) return { ok: false, error: "Close the PayMongo checkout before cancelling this booking." };
    if (target.status === "Expired" || target.status === "Declined" || target.status === "Cancelled") return { ok: true };
    target.status = "Cancelled";
    target.statusReason = "The venue cancelled this request. Contact the venue if you need help.";
    db.slots = db.slots.filter((slot) => slot.reference !== reference);
    return { ok: true };
  }
  if ((action === "accept" && target.status === "Awaiting Payment") || (action === "confirm" && target.status === "Confirmed")) return { ok: true };
  if (!isVenueDate(target.dateLabel) || !VENUE_CONFIG.timeBlocks.includes(target.timeLabel) || getBlockPhase(target.dateLabel, target.timeLabel, now) !== "future" || db.blockedDays[target.dateLabel]) return { ok: false, error: "This time is no longer available." };
  const conflict = db.bookings.some((booking) => booking.reference !== reference && overlaps(target, booking) && (booking.status === "Confirmed" || booking.status === "Awaiting Payment"));
  const slotConflict = db.slots.some((slot) => slot.dateLabel === target.dateLabel && slot.timeLabel === target.timeLabel && (target.court === "BOTH" || slot.court === target.court) && slot.reference !== reference && slot.status !== "Available");
  if (conflict || slotConflict) return { ok: false, error: "This slot is already held or confirmed for another customer." };
  if (action === "accept") {
    if (!awaitingApproval(target)) return { ok: false, error: "Only a pending request can be accepted." };
    const blockHour = 8 + VENUE_CONFIG.timeBlocks.indexOf(target.timeLabel) * VENUE_CONFIG.slotDurationHours;
    const blockStart = Date.parse(`${target.dateLabel}T${String(blockHour).padStart(2, "0")}:00:00+08:00`);
    target.status = "Awaiting Payment";
    target.acceptedAt = now.toISOString();
    target.paymentExpiresAt = new Date(Math.min(now.getTime() + VENUE_CONFIG.holdMinutes * 60000, blockStart)).toISOString();
    target.statusReason = "Your request was accepted. Complete payment before the deadline to confirm your booking.";
    occupy(db, target, "Held");
  } else {
    if (target.paymentMethod === "PayMongo" || target.checkout) return { ok: false, error: "PayMongo payments are confirmed automatically. Use Check payment to refresh their status." };
    if (target.status !== "Awaiting Payment") return { ok: false, error: "Accept the request first. Expired holds cannot be confirmed." };
    target.status = "Confirmed";
    target.confirmedAt = now.toISOString();
    target.statusReason = "Payment verified. Your court, date and time are confirmed.";
    occupy(db, target, "Booked");
    resolveCompetingRequests(db, target);
  }
  return { ok: true };
}
