import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { VENUE_CONFIG } from "@/config/venue";
import { createBookingRecord, readDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  const denied = await requireStaff(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as {
      reference?: string;
      court?: "MARTA" | "NILA";
      dateLabel?: string;
      timeLabel?: string;
    };

    const db = await readDb();
    const existing = db.bookings.find((b) => b.reference === body.reference);
    const timeIdx = VENUE_CONFIG.timeBlocks.indexOf(body.timeLabel || "");

    if (timeIdx === -1 || timeIdx >= VENUE_CONFIG.timeBlocks.length - 1) {
      return NextResponse.json(
        { error: "No later 2-hour block available on this day." },
        { status: 400 }
      );
    }

    const nextTime = VENUE_CONFIG.timeBlocks[timeIdx + 1];
    const result = await createBookingRecord({
      court: body.court || "MARTA",
      dateLabel: body.dateLabel || "",
      timeLabel: nextTime,
      playerName: existing ? `${existing.playerName} (Ext.)` : "Extended Slot",
      phone: existing?.phone || "Walk-in",
      paymentMethod: existing?.paymentMethod || "Card",
      status: "Confirmed",
      prefix: "EXT",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to extend booking." },
      { status: 400 }
    );
  }
}
