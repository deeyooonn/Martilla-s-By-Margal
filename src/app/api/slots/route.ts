import { NextRequest, NextResponse } from "next/server";
import { getScheduleSlots, readDb } from "@/lib/store";
import { getVenueDays } from "@/lib/venue-time";

export async function GET(req: NextRequest) {
  const db = readDb();
  const days = getVenueDays(new Date());
  const date = req.nextUrl.searchParams.get("date") || days[0];
  const isBlocked = Boolean(db.blockedDays[date]);

  const slots = (days.includes(date) ? getScheduleSlots(db, date) : [])
    .map(({ dateLabel, timeLabel, court, status }) => ({
      dateLabel,
      timeLabel,
      court,
      status: isBlocked ? "Unavailable" : status,
    }));

  return NextResponse.json({
    date,
    blocked: isBlocked,
    days,
    slots,
  });
}
