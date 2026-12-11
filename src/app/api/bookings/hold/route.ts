import { NextRequest, NextResponse } from "next/server";
import { createBookingRecord, isValidPhMobile } from "@/lib/store";
import type { CourtId } from "@/config/venue";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      court?: CourtId;
      dateLabel?: string;
      timeLabel?: string;
      playerName?: string;
      phone?: string;
      paymentMethod?: "GCash" | "Maya" | "Card";
      policyAccepted?: boolean;
    };

    if (!body.court || !body.dateLabel || !body.timeLabel) {
      return NextResponse.json(
        { error: "Missing court, date, or time slot." },
        { status: 400 }
      );
    }

    if (!body.playerName?.trim()) {
      return NextResponse.json(
        { error: "Please enter your name so we know who is playing." },
        { status: 400 }
      );
    }

    if (!body.phone || !isValidPhMobile(body.phone)) {
      return NextResponse.json(
        {
          error:
            "That phone number doesn't look right. Use a number like 0917 123 4567.",
        },
        { status: 400 }
      );
    }

    if (!body.policyAccepted) {
      return NextResponse.json(
        {
          error:
            "Please confirm that you understand downpayments are non-refundable.",
        },
        { status: 400 }
      );
    }

    const result = createBookingRecord({
      court: body.court,
      dateLabel: body.dateLabel,
      timeLabel: body.timeLabel,
      playerName: body.playerName,
      phone: body.phone,
      paymentMethod: body.paymentMethod ?? "GCash",
      status: "Confirmed",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process booking request." },
      { status: 400 }
    );
  }
}
