import { getStaffSession, sameOrigin, STAFF_SESSION_COOKIE } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { createBookingRecord, isValidPhMobile } from "@/lib/store";

import { facebookProfile } from "@/lib/facebook-profile";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const staff = await getStaffSession(req.cookies.get(STAFF_SESSION_COOKIE)?.value);
  if (!staff) return NextResponse.json({ error: "Staff sign-in is required." }, { status: 401 });
  try {
    const body = (await req.json()) as {
      court?: "MARTA" | "NILA" | "BOTH";
      phone?: string;
      facebookUrl?: string;
      kind?: "court" | "open-play";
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

    const phone = body.phone?.trim();
    if (phone && !isValidPhMobile(phone)) return NextResponse.json({ error: "Enter a valid Philippine mobile number." }, { status: 400 });
    const result = await createBookingRecord({
      court: body.court,
      dateLabel: body.dateLabel,
      timeLabel: body.timeLabel,
      playerName: body.playerName,
      phone: phone || "",
      facebookUrl: facebookProfile(body.facebookUrl?.trim()),
      recordedBy: staff.email,
      kind: body.kind === "open-play" ? "open-play" : "court",
      paymentMethod: "Pay at venue",
      status: "Confirmed",
      prefix: "WLK",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error && error.message.startsWith("Enter a") ? error.message : "Unable to save booking. Check the details and try again." },
      { status: 400 }
    );
  }
}
