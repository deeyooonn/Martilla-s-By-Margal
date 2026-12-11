import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase();
  const db = readDb();

  if (!q) {
    return NextResponse.json({ bookings: db.bookings });
  }

  const digits = q.replace(/\D/g, "");
  const matches = db.bookings.filter((b) => {
    const refMatch = b.reference.toLowerCase().includes(q);
    const phoneMatch =
      digits.length >= 4 && b.phone.replace(/\D/g, "").includes(digits);
    return refMatch || phoneMatch;
  });

  return NextResponse.json({ bookings: matches });
}
