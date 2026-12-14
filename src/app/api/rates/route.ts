import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { VENUE_CONFIG } from "@/config/venue";

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    rates: {
      rateSchedule: db.settings.rateSchedule,
      martaPerBlock: db.settings.martaPerBlock,
      nilaPerBlock: db.settings.nilaPerBlock,
      bothCourtsPerBlock: db.settings.bothCourtsPerBlock,
      downpaymentNote: VENUE_CONFIG.rates.downpaymentNote,
    },
    contact: {
      address: db.settings.address,
      phone: db.settings.phone,
      email: db.settings.email,
      gcashNumber: db.settings.gcashNumber,
      mayaNumber: db.settings.mayaNumber,
    },
  });
}
