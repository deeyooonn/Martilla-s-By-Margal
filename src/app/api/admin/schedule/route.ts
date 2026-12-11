import { NextRequest, NextResponse } from "next/server";
import { readDb, SCHEDULE_DAYS } from "@/lib/store";

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date") || SCHEDULE_DAYS[0];
  const db = readDb();

  return NextResponse.json({
    date,
    blocked: Boolean(db.blockedDays[date]),
    bookings: db.bookings,
    blockedDays: db.blockedDays,
  });
}
