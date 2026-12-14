import { reconcilePayments } from "@/lib/payment-workflow";
import { NextRequest, NextResponse } from "next/server";
import { getScheduleSlots, readDb } from "@/lib/store";
import { getVenueDate, getVenueDays, isVenueDate } from "@/lib/venue-time";

export async function GET(req: NextRequest) {
  const now = new Date();
  const today = getVenueDate(now);
  const date = req.nextUrl.searchParams.get("date") || today;
  if (!isVenueDate(date)) return NextResponse.json({ error: "Choose a valid date." }, { status: 400 });

  await reconcilePayments();
  const db = await readDb();
  const isBlocked = Boolean(db.blockedDays[date]);
  const isPast = date < today;
  const slots = getScheduleSlots(db, date)
    .map(({ dateLabel, timeLabel, court, status }) => ({
      dateLabel,
      timeLabel,
      court,
      status: isBlocked || isPast ? "Unavailable" : status,
    }));

  return NextResponse.json({
    date,
    blocked: isBlocked,
    days: getVenueDays(now),
    slots,
  });
}
