import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb, withDbTransaction } from "@/lib/store";
import { updateBooking } from "@/lib/booking-workflow";
import { reconcilePayments, syncPayment } from "@/lib/payment-workflow";

export async function POST(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    if (typeof body.reference !== "string" || !["accept", "confirm", "cancel", "check"].includes(body.action)) return NextResponse.json({ error: "Choose a valid request and action." }, { status: 400 });
    await reconcilePayments();
    if (body.action === "check" || body.action === "cancel") {
      await syncPayment(body.reference, body.action === "cancel");
      if (body.action === "check") return NextResponse.json({ ok: true, bookings: (await readDb()).bookings });
      if ((await readDb()).bookings.find((entry) => entry.reference === body.reference)?.checkout?.paymentId) return NextResponse.json({ error: "Payment received. Resolve any cancellation or refund in PayMongo before changing the booking." }, { status: 409 });
    }
    const result = await withDbTransaction((db) => ({ ...updateBooking(db, body.reference, body.action), bookings: db.bookings }));
    return NextResponse.json(result, { status: result.ok ? 200 : 409 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save this update." }, { status: 409 });
  }
}
