import type { CourtId } from "@/config/venue";
import type { ScheduleSlot } from "@/data/mock-schedule";

export function courtSlotStatus(
  slots: ScheduleSlot[],
  court: CourtId,
  time: string,
  phase: "past" | "current" | "future",
  blocked: boolean,
): "Available" | "Unavailable" | "Ongoing" | "Payment in process" | "Vacant" | "Booked" | "Open play" | "Open play ongoing" | "Mixed" {
  if (blocked || phase === "past") return "Unavailable";
  if (court === "BOTH") {
    const marta = courtSlotStatus(slots, "MARTA", time, phase, blocked);
    const nila = courtSlotStatus(slots, "NILA", time, phase, blocked);
    return marta === nila ? marta : "Mixed";
  }
  const courts = [court];
  const statuses = courts.map((name) => slots.find((slot) => slot.court === name && slot.timeLabel === time)?.status);
  if (statuses.some((status) => status === "Booked")) return phase === "current" ? "Ongoing" : "Booked";
  if (statuses.some((status) => status === "Open play")) return phase === "current" ? "Open play ongoing" : "Open play";
  if (statuses.some((status) => status === "Held")) return "Payment in process";
  return statuses.every((status) => status === "Available") ? (phase === "current" ? "Vacant" : "Available") : "Unavailable";
}
