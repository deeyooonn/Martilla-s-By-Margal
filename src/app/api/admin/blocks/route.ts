import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { withDbTransaction } from "@/lib/store";
import { isVenueDate } from "@/lib/venue-time";

export async function POST(req: NextRequest) {
  const denied = await requireStaff(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as { dateLabel?: string };
    if (!isVenueDate(body.dateLabel)) {
      return NextResponse.json(
        { error: "Choose a valid date." },
        { status: 400 }
      );
    }

    const date = body.dateLabel;
    return await withDbTransaction((db) => {
    const nextBlocked = !db.blockedDays[date];
    db.blockedDays[date] = nextBlocked;


    return NextResponse.json({
      dateLabel: body.dateLabel,
      blocked: nextBlocked,
      blockedDays: db.blockedDays,
    });
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to toggle day block." },
      { status: 400 }
    );
  }
}
