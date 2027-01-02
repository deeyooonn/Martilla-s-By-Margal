import { CourtId } from "@/config/venue";

export type SlotStatus = "Available" | "Held" | "Booked" | "Unavailable" | "Open play";

export interface ScheduleSlot {
  id: string;
  dateLabel: string;
  timeLabel: string;
  court: "MARTA" | "NILA";
  status: SlotStatus;
  bookedBy?: string;
  restoreOpenPlay?: boolean;
  reference?: string;
}

export interface BookingRecord {
  reference: string;
  court: CourtId;
  dateLabel: string;
  timeLabel: string;
  playerName: string;
  kind?: "court" | "open-play";
  facebookUrl?: string;
  recordedBy?: string;
  phone: string;
  status: "Pending Approval" | "Awaiting Payment" | "Confirmed" | "Pending Verification" | "Cancelled" | "Expired" | "Declined";
  paymentMethod: "GCash" | "Maya" | "Card" | "PayMongo" | "Pay at venue";
  amountLabel: string;
  createdAt: string;
  queueOrder?: number;
  acceptedAt?: string;
  paymentExpiresAt?: string;
  confirmedAt?: string;
  statusReason?: string;
  quotedAmount?: number;
  checkout?: {
    key: string;
    createdAt: string;
    amount: number;
    livemode: boolean;
    request: Record<string, unknown>;
    sessionId?: string;
    url?: string;
    closed?: boolean;
    paymentId?: string;
    review?: string;
    checkedAt?: string;
  };
}

export interface TournamentMatch {
  id: string;
  round: "Semifinal 1" | "Semifinal 2" | "Final";
  court: "MARTA" | "NILA";
  matchNumber: string;
  teamA: string;
  teamB: string;
  scoreA: string;
  scoreB: string;
}

export const SCHEDULE_DAYS = [
  "Sat, Mar 14",
  "Sun, Mar 15",
  "Mon, Mar 16",
  "Tue, Mar 17",
  "Wed, Mar 18",
  "Thu, Mar 19",
  "Fri, Mar 20",
] as const;

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    reference: "MRT-2026-0419",
    court: "MARTA",
    dateLabel: "Sat, Mar 14",
    timeLabel: "2:00 PM to 4:00 PM",
    playerName: "Marco Villanueva",
    phone: "0917 412 8890",
    status: "Confirmed",
    paymentMethod: "GCash",
    amountLabel: "TBD (GCash)",
    createdAt: "Sat, Mar 14 · 9:15 AM",
  },
  {
    reference: "MRT-2026-0420",
    court: "NILA",
    dateLabel: "Sat, Mar 14",
    timeLabel: "6:00 PM to 8:00 PM",
    playerName: "Bea Santos",
    phone: "0918 552 3310",
    status: "Pending Verification",
    paymentMethod: "Maya",
    amountLabel: "TBD (Maya)",
    createdAt: "Sat, Mar 14 · 11:02 AM",
  },
  {
    reference: "MRT-2026-0421",
    court: "BOTH",
    dateLabel: "Sun, Mar 15",
    timeLabel: "4:00 PM to 6:00 PM",
    playerName: "Margal Weekend Club",
    phone: "0917 880 1122",
    status: "Pending Verification",
    paymentMethod: "GCash",
    amountLabel: "TBD (GCash)",
    createdAt: "Sat, Mar 14 · 12:30 PM",
  },
];

export function buildInitialSchedule(timeBlocks: readonly string[]): ScheduleSlot[] {
  const slots: ScheduleSlot[] = [];

  SCHEDULE_DAYS.forEach((day, dayIdx) => {
    timeBlocks.forEach((timeLabel, timeIdx) => {
      (["MARTA", "NILA"] as const).forEach((court) => {
        let status: SlotStatus = "Available";

        if (dayIdx === 0 && timeIdx === 0) {
          status = "Unavailable";
        } else if (dayIdx === 0 && court === "MARTA" && (timeIdx === 3 || timeIdx === 5)) {
          status = "Booked";
        } else if (dayIdx === 0 && court === "NILA" && timeIdx === 5) {
          status = "Held";
        } else if (dayIdx === 1 && timeIdx === 4) {
          status = "Held";
        } else if ((dayIdx + timeIdx) % 7 === 0 && timeIdx > 1) {
          status = "Booked";
        }

        slots.push({
          id: `${day}-${court}-${timeIdx}`,
          dateLabel: day,
          timeLabel,
          court,
          status,
          reference: status === "Booked" ? "MRT-2026-0419" : undefined,
        });
      });
    });
  });

  return slots;
}

export const INITIAL_TOURNAMENT_MATCHES: TournamentMatch[] = [
  {
    id: "m1",
    round: "Semifinal 1",
    court: "MARTA",
    matchNumber: "01",
    teamA: "Villanueva / Cruz",
    teamB: "Reyes / Lim",
    scoreA: "",
    scoreB: "",
  },
  {
    id: "m2",
    round: "Semifinal 2",
    court: "NILA",
    matchNumber: "02",
    teamA: "Santos / Bautista",
    teamB: "Tan / Mendoza",
    scoreA: "",
    scoreB: "",
  },
  {
    id: "m3",
    round: "Final",
    court: "MARTA",
    matchNumber: "03",
    teamA: "Winner Match 01",
    teamB: "Winner Match 02",
    scoreA: "",
    scoreB: "",
  },
];
