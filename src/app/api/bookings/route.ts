import { reconcilePayments } from "@/lib/payment-workflow";
﻿import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { toPublicBooking } from "@/lib/public-booking";

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q")?.trim().toLowerCase();
  if (!query) return NextResponse.json({ bookings: [] });

  const digits = query.replace(/\D/g, "");
  const phone = /^(?:\+?63|0)[\d\s()-]+$/.test(query)
    ? digits.replace(/^63(?=9\d{9}$)/, "0")
    : "";
  await reconcilePayments();
  const matches = (await readDb()).bookings.filter(
    (booking) =>
      booking.reference.toLowerCase() === query ||
      (/^09\d{9}$/.test(phone) && booking.phone.replace(/\D/g, "") === phone)
  );

  return NextResponse.json({ bookings: matches.map((booking) => toPublicBooking(booking)) });
}
