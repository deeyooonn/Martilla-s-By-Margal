import { NextRequest, NextResponse } from "next/server";
import { readDb, SCHEDULE_DAYS } from "@/lib/store";

export async function GET(req: NextRequest) {
  const db = readDb();
  const date = req.nextUrl.searchParams.get("date") || SCHEDULE_DAYS[0];
  const isBlocked = Boolean(db.blockedDays[date]);

  const slots = db.slots
    .filter((s) => s.dateLabel === date)
    .map((s) => (isBlocked ? { ...s, status: "Unavailable" as const } : s));

  return NextResponse.json({
    date,
    blocked: isBlocked,
    days: SCHEDULE_DAYS,
    slots,
  });
}
