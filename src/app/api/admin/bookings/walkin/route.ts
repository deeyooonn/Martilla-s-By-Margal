import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { createBookingRecord } from "@/lib/store";

export async function POST(req: NextRequest) {
  const denied = await requireStaff(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as {
      court?: "MARTA" | "NILA";
      dateLabel?: string;
      timeLabel?: string;
      playerName?: string;
    };

    if (!body.court || !body.dateLabel || !body.timeLabel || !body.playerName?.trim()) {
      return NextResponse.json(
        { error: "Missing required walk-in fields." },
        { status: 400 }
      );
    }

    const result = await createBookingRecord({
      court: body.court,
      dateLabel: body.dateLabel,
      timeLabel: body.timeLabel,
      playerName: body.playerName,
      phone: "Walk-in",
      paymentMethod: "Card",
      status: "Confirmed",
      prefix: "WLK",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to log walk-in." },
      { status: 400 }
    );
  }
}
