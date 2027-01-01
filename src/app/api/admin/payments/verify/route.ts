import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb, withDbTransaction } from "@/lib/store";
import { updateBooking } from "@/lib/booking-workflow";

export async function POST(req: NextRequest) {
  const denied = await requireStaff(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    if (typeof body.reference !== "string" || !["accept", "confirm", "cancel"].includes(body.action)) return NextResponse.json({ error: "Choose a valid request and action." }, { status: 400 });
      const result = await withDbTransaction((db) => ({ ...updateBooking(db, body.reference, body.action), bookings: db.bookings }));
    return NextResponse.json(result, { status: result.ok ? 200 : 409 });
  } catch { return NextResponse.json({ error: "Unable to update booking." }, { status: 400 }); }
}
