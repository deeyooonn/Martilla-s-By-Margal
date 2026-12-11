import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  const { ref } = await context.params;
  const decoded = decodeURIComponent(ref).toLowerCase();
  const db = readDb();

  const booking = db.bookings.find(
    (b) => b.reference.toLowerCase() === decoded
  );

  if (!booking) {
    return NextResponse.json(
      { error: "Booking reference not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ booking });
}
