import type { CourtId } from "@/config/venue";
import type { ScheduleSlot } from "@/data/mock-schedule";

export function courtSlotStatus(
  slots: ScheduleSlot[],
  court: CourtId,
  time: string,
  phase: "past" | "current" | "future",
  blocked: boolean,
): "Available" | "Unavailable" | "Ongoing" | "Payment in process" {
  const courts = court === "BOTH" ? ["MARTA", "NILA"] : [court];
  const statuses = courts.map((name) => slots.find((slot) => slot.court === name && slot.timeLabel === time)?.status);
  if (blocked) return "Unavailable";
  if (phase === "current") return "Ongoing";
  if (phase === "past") return "Unavailable";
  if (statuses.some((status) => status === "Booked" || status === "Unavailable")) return "Unavailable";
  if (statuses.some((status) => status === "Held")) return "Payment in process";
  return statuses.every((status) => status === "Available") ? "Available" : "Unavailable";
}
