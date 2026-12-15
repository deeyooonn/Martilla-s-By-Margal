import { reconcilePayments } from "@/lib/payment-workflow";
import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { getScheduleSlots, readDb } from "@/lib/store";
import { getVenueDate, isVenueDate } from "@/lib/venue-time";

export async function GET(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  const date = req.nextUrl.searchParams.get("date") || getVenueDate(new Date());
  if (!isVenueDate(date)) return NextResponse.json({ error: "Choose a valid date." }, { status: 400 });
  await reconcilePayments();
  const db = await readDb();

  return NextResponse.json({
    date,
    blocked: Boolean(db.blockedDays[date]),
    bookings: db.bookings,
    slots: getScheduleSlots(db, date),
    blockedDays: db.blockedDays,
  });
}
