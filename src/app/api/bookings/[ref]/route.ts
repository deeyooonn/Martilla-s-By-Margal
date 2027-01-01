import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { toPublicBooking } from "@/lib/public-booking";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  const { ref } = await context.params;
  const reference = ref.toLowerCase();
  const db = await readDb();
  const booking = db.bookings.find((entry) => entry.reference.toLowerCase() === reference);
  if (!booking) return NextResponse.json({ error: "Booking reference not found." }, { status: 404 });
  return NextResponse.json({ booking: toPublicBooking(booking) }, { headers: { "Cache-Control": "no-store" } });
}
