import { toPublicBooking } from "@/lib/public-booking";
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
      paymentMethod?: "Pay at venue";
      policyAccepted?: boolean;
      kind?: "court" | "open-play";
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
            "Please acknowledge that staff must confirm your request.",
        },
        { status: 400 }
      );
    }

    const result = await createBookingRecord({
      court: body.court,
      dateLabel: body.dateLabel,
      timeLabel: body.timeLabel,
      playerName: body.playerName,
      phone: body.phone,
      paymentMethod: "Pay at venue",
      status: "Pending Approval",
      kind: body.kind === "open-play" ? "open-play" : "court",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ booking: toPublicBooking(result.booking) }, { status: 201 });
  } catch (error) {
    // Keep operational failures observable without logging customer input.
    console.error("Booking persistence failed", error instanceof Error ? { name: error.name, message: error.message } : { name: "UnknownError" });
    return NextResponse.json(
      { error: "Unable to process booking request." },
      { status: 400 }
    );
  }
}
