import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as { dateLabel?: string };
    if (!body.dateLabel) {
      return NextResponse.json(
        { error: "Missing dateLabel." },
        { status: 400 }
      );
    }

    const db = readDb();
    const nextBlocked = !db.blockedDays[body.dateLabel];
    db.blockedDays[body.dateLabel] = nextBlocked;
    writeDb(db);

    return NextResponse.json({
      dateLabel: body.dateLabel,
      blocked: nextBlocked,
      blockedDays: db.blockedDays,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to toggle day block." },
      { status: 400 }
    );
  }
}
