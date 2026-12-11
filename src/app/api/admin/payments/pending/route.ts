import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET() {
  const db = readDb();
  const pending = db.bookings.filter(
    (b) => b.status === "Pending Verification"
  );
  return NextResponse.json({
    pending,
    all: db.bookings,
  });
}
