import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { getVenueDays } from "@/lib/venue-time";

export async function GET(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  const date = req.nextUrl.searchParams.get("date") || getVenueDays(new Date())[0];
  const db = readDb();

  return NextResponse.json({
    date,
    blocked: Boolean(db.blockedDays[date]),
    bookings: db.bookings,
    blockedDays: db.blockedDays,
  });
}
