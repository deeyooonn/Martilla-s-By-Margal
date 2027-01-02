import { timesOverlap } from "@/lib/venue-time";
import { publishedRateSchedule } from "@/config/venue";
import { usesFirestore } from "@/lib/firestore";
import { readFirestore, changeFirestore, readFirestoreSettings } from "@/lib/firestore-store";
import { randomUUID } from "node:crypto";
import { expireHolds, occupy, resolveCompetingRequests } from "@/lib/booking-workflow";
import { quoteRate, formatRate, openPlayRate } from "@/lib/rates";
import fs from "fs";
import path from "path";
import { VENUE_CONFIG, DEFAULT_RATE_SCHEDULE, type RateSchedule, type CourtId } from "@/config/venue";
import { getBlockPhase, isVenueDate, isBookingClosed } from "@/lib/venue-time";
import {
  type BookingRecord,
  type ScheduleSlot,
  type TournamentMatch,
} from "@/data/mock-schedule";

export interface VenueSettingsState {
  rateSchedule: RateSchedule;
  gcashQr?: string;
  mayaQr?: string;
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

export function createSeedState(): DatabaseState {
  return {
    bookings: [],
    slots: [],
    blockedDays: {},
    matches: [],
    settings: {
      rateSchedule: structuredClone(DEFAULT_RATE_SCHEDULE),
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

// A single-host file transaction prevents concurrent requests from claiming the same slot.
// Hosted deployments must use a shared transactional database, not isolated local files.
function readLocalDb(): DatabaseState {
  const state = fs.existsSync(DB_PATH) ? JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as DatabaseState : createSeedState();
  state.settings.rateSchedule ??= structuredClone(DEFAULT_RATE_SCHEDULE);
  state.settings.rateSchedule = publishedRateSchedule(state.settings.rateSchedule);
  expireHolds(state);
  return state;
}

export async function readDb(): Promise<DatabaseState> {
  if (usesFirestore()) return readFirestore(createSeedState);
  if (process.env.VERCEL) throw new Error("Configure Firestore before accessing venue data on Vercel.");
  return readLocalDb();
}

export async function readSettings() {
  return usesFirestore() ? readFirestoreSettings(createSeedState) : (await readDb()).settings;
}

export async function withDbTransaction<T>(change: (state: DatabaseState) => T): Promise<T> {
  if (usesFirestore()) return changeFirestore(createSeedState, change);
  if (process.env.VERCEL) throw new Error("Configure Firestore before saving venue data on Vercel.");
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const lock = DB_PATH + ".lock";
  let descriptor: number;
  try { descriptor = fs.openSync(lock, "wx"); }
  catch { throw new Error("Another update is being saved. Please try again."); }
  const temporary = DB_PATH + "." + randomUUID() + ".tmp";
  try {
    const state = readLocalDb();
    const result = change(state);
    fs.writeFileSync(temporary, JSON.stringify(state, null, 2), "utf-8");
    fs.renameSync(temporary, DB_PATH);
    return result;
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
    fs.closeSync(descriptor);
    fs.unlinkSync(lock);
  }
}

export function isValidPhMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return /^09\d{9}$/.test(digits);
}

export function generateReference(prefix = "MRT"): string {
  return `${prefix}-${new Date().getUTCFullYear()}-${randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase()}`;
}

export function getScheduleSlots(db: DatabaseState, day: string): ScheduleSlot[] {
  const stored = db.slots.filter((slot) => slot.dateLabel === day);
  const courts = ["MARTA", "NILA"] as const;
  return VENUE_CONFIG.timeBlocks.flatMap((timeLabel, index) =>
    courts.map((court) =>
      (() => { const match = stored.find((slot) => slot.court === court && timesOverlap(slot.timeLabel, timeLabel)); return match ? { ...match, timeLabel, id: `${day}-${court}-${index}` } : undefined; })() ?? {
        id: `${day}-${court}-${index}`,
        dateLabel: day,
        timeLabel,
        court,
        status: "Available",
      }
    )
  );
}

export async function createBookingRecord(input: {
  court: CourtId;
  dateLabel: string;
  timeLabel: string;
  playerName: string;
  phone: string;
  paymentMethod: BookingRecord["paymentMethod"];
  status?: BookingRecord["status"];
  prefix?: string;
  kind?: BookingRecord["kind"];
  facebookUrl?: string;
  recordedBy?: string;
}): Promise<{ ok: true; booking: BookingRecord } | { ok: false; error: string }> {
  if (!["MARTA", "NILA", "BOTH"].includes(input.court) || !isVenueDate(input.dateLabel) || !VENUE_CONFIG.timeBlocks.includes(input.timeLabel)) {
    return { ok: false, error: "Choose a valid date and time slot." };
  }

  const openPlay = input.kind === "open-play";
  const openAmount = openPlayRate(input.timeLabel);
  if (openPlay && (input.court === "BOTH" || openAmount === null)) {
    return { ok: false, error: "Choose one court during published open play hours." };
  }
  const phase = getBlockPhase(input.dateLabel, input.timeLabel, new Date());
  if (phase === "past" || (phase === "current" && input.prefix !== "WLK")) {
    return { ok: false, error: "That time is no longer available. Choose another slot." };
  }

  return withDbTransaction<{ ok: true; booking: BookingRecord } | { ok: false; error: string }>((db) => {
  // Recheck inside the transaction: a form or request may cross the cutoff while waiting.
  if (input.prefix !== "WLK" && input.prefix !== "EXT" && isBookingClosed(input.dateLabel, input.timeLabel, new Date())) {
    return { ok: false, error: `Bookings close ${VENUE_CONFIG.bookingCutoffMinutes / 60} hour${VENUE_CONFIG.bookingCutoffMinutes === 60 ? "" : "s"} before the session starts. Choose a later time.` };
  }
  if (db.blockedDays[input.dateLabel]) {
    return { ok: false, error: "That day is currently blocked for play." };
  }

  const targetCourts: Array<"MARTA" | "NILA"> =
    input.court === "BOTH" ? ["MARTA", "NILA"] : [input.court];
  const daySlots = getScheduleSlots(db, input.dateLabel);

  for (const c of targetCourts) {
    const slot = daySlots.find(
      (s) =>
        s.dateLabel === input.dateLabel &&
        s.timeLabel === input.timeLabel &&
        s.court === c
    );
    if (!slot || (openPlay ? slot.status !== "Open play" && !(input.prefix === "WLK" && slot.status === "Available") : slot.status !== "Available")) {
      return {
        ok: false,
        error: "That slot was just booked. Here are the open times.",
      };
    }
  }

  const reference = generateReference(input.prefix ?? "MRT");
  const amount = openPlay ? openAmount : quoteRate(db.settings.rateSchedule, input.court, input.dateLabel, input.timeLabel)?.amount;
  const booking: BookingRecord = {
    reference,
    court: input.court,
    dateLabel: input.dateLabel,
    timeLabel: input.timeLabel,
    playerName: input.playerName.trim(),
    phone: input.phone.trim(),
    status: input.status ?? "Pending Approval",
    paymentMethod: input.paymentMethod,
    kind: input.kind,
    facebookUrl: input.facebookUrl,
    recordedBy: input.recordedBy,
    amountLabel: formatRate(amount),
    quotedAmount: amount ?? undefined,
    createdAt: new Date().toISOString(),
    queueOrder: Math.max(0, ...db.bookings.map((entry) => entry.queueOrder ?? 0)) + 1,
  };

  db.bookings = [booking, ...db.bookings];
  if (booking.status === "Confirmed") {
    occupy(db, booking, "Booked");
    resolveCompetingRequests(db, booking);
  }
  return { ok: true, booking };
  });
}
