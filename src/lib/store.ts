import fs from "fs";
import path from "path";
import { VENUE_CONFIG, type CourtId } from "@/config/venue";
import {
  INITIAL_BOOKINGS,
  INITIAL_TOURNAMENT_MATCHES,
  SCHEDULE_DAYS,
  buildInitialSchedule,
  type BookingRecord,
  type ScheduleSlot,
  type TournamentMatch,
} from "@/data/mock-schedule";

export interface VenueSettingsState {
  martaPerBlock: string;
  nilaPerBlock: string;
  bothCourtsPerBlock: string;
  address: string;
  phone: string;
  email: string;
  gcashNumber: string;
  mayaNumber: string;
}

export interface DatabaseState {
  bookings: BookingRecord[];
  slots: ScheduleSlot[];
  blockedDays: Record<string, boolean>;
  matches: TournamentMatch[];
  settings: VenueSettingsState;
}

const DB_PATH = path.join(process.cwd(), "data", "martilas-db.json");

function createSeedState(): DatabaseState {
  return {
    bookings: [...INITIAL_BOOKINGS],
    slots: buildInitialSchedule(VENUE_CONFIG.timeBlocks),
    blockedDays: {},
    matches: [...INITIAL_TOURNAMENT_MATCHES],
    settings: {
      martaPerBlock: VENUE_CONFIG.rates.martaPerBlock,
      nilaPerBlock: VENUE_CONFIG.rates.nilaPerBlock,
      bothCourtsPerBlock: VENUE_CONFIG.rates.bothCourtsPerBlock,
      address: VENUE_CONFIG.contact.address,
      phone: VENUE_CONFIG.contact.phone,
      email: VENUE_CONFIG.contact.email,
      gcashNumber: VENUE_CONFIG.contact.gcashNumber,
      mayaNumber: VENUE_CONFIG.contact.mayaNumber,
    },
  };
}

let memoryFallback: DatabaseState | null = null;

export function readDb(): DatabaseState {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      if (raw.trim()) {
        return JSON.parse(raw) as DatabaseState;
      }
    }
  } catch {
    // Fall back to memory
  }

  if (!memoryFallback) {
    memoryFallback = createSeedState();
    writeDb(memoryFallback);
  }
  return memoryFallback;
}

export function writeDb(state: DatabaseState): void {
  memoryFallback = state;
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Ignore write failures on read-only filesystems
  }
}

export function isValidPhMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return /^09\d{9}$/.test(digits);
}

export function generateReference(prefix = "MRT"): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-2026-${num}`;
}

export function createBookingRecord(input: {
  court: CourtId;
  dateLabel: string;
  timeLabel: string;
  playerName: string;
  phone: string;
  paymentMethod: "GCash" | "Maya" | "Card";
  status?: BookingRecord["status"];
  prefix?: string;
}): { ok: true; booking: BookingRecord } | { ok: false; error: string } {
  const db = readDb();

  if (db.blockedDays[input.dateLabel]) {
    return { ok: false, error: "That day is currently blocked for play." };
  }

  const targetCourts: Array<"MARTA" | "NILA"> =
    input.court === "BOTH" ? ["MARTA", "NILA"] : [input.court];

  for (const c of targetCourts) {
    const slot = db.slots.find(
      (s) =>
        s.dateLabel === input.dateLabel &&
        s.timeLabel === input.timeLabel &&
        s.court === c
    );
    if (!slot || slot.status !== "Available") {
      return {
        ok: false,
        error: "That slot was just booked. Here are the open times.",
      };
    }
  }

  const reference = generateReference(input.prefix ?? "MRT");
  const booking: BookingRecord = {
    reference,
    court: input.court,
    dateLabel: input.dateLabel,
    timeLabel: input.timeLabel,
    playerName: input.playerName.trim(),
    phone: input.phone.trim(),
    status: input.status ?? "Confirmed",
    paymentMethod: input.paymentMethod,
    amountLabel:
      input.prefix === "WLK" ? "Walk-in" : `TBD (${input.paymentMethod})`,
    createdAt: new Date().toLocaleTimeString("en-PH", {
      hour: "numeric",
      minute: "2-digit",
    }),
  };

  db.bookings = [booking, ...db.bookings];
  db.slots = db.slots.map((s) => {
    if (
      s.dateLabel === input.dateLabel &&
      s.timeLabel === input.timeLabel &&
      targetCourts.includes(s.court)
    ) {
      return {
        ...s,
        status: "Booked",
        bookedBy: booking.playerName,
        reference: booking.reference,
      };
    }
    return s;
  });

  writeDb(db);
  return { ok: true, booking };
}

export { SCHEDULE_DAYS };
