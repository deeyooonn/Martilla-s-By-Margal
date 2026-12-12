import type { CourtId } from "@/config/venue";
import type { ScheduleSlot } from "@/data/mock-schedule";

export function courtSlotStatus(
  slots: ScheduleSlot[],
  court: CourtId,
  time: string,
  phase: "past" | "current" | "future",
  blocked: boolean,
): "Available" | "Booked" | "Unavailable" {
  if (blocked || phase !== "future") return "Unavailable";
  const courts = court === "BOTH" ? ["MARTA", "NILA"] : [court];
  const statuses = courts.map((name) => slots.find((slot) => slot.court === name && slot.timeLabel === time)?.status);
  if (statuses.every((status) => status === "Available")) return "Available";
  if (statuses.some((status) => status === "Booked" || status === "Held")) return "Booked";
  return "Unavailable";
}
