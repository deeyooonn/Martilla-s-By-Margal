import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { toPublicBooking } from "@/lib/public-booking";
import { paymongoConfig } from "@/lib/paymongo";
import { syncPayment } from "@/lib/payment-workflow";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  const { ref } = await context.params;
  const reference = ref.toLowerCase();
  const existing = (await readDb()).bookings.find((entry) => entry.reference.toLowerCase() === reference);
  if (existing?.checkout && !existing.checkout.closed && (!existing.checkout.checkedAt || Date.now() - Date.parse(existing.checkout.checkedAt) > 15000)) {
    try { await syncPayment(existing.reference); } catch { /* Keep the court held; webhook or next poll retries. */ }
  }
  const db = await readDb();
  const booking = db.bookings.find((entry) => entry.reference.toLowerCase() === reference);

  if (!booking) {
    return NextResponse.json({ error: "Booking reference not found." }, { status: 404 });
  }

  const config = paymongoConfig();
  return NextResponse.json({ booking: toPublicBooking(booking, db.settings), payments: { ready: Boolean(config), testMode: config ? !config.livemode : false, methods: config?.methods ?? ["card", "gcash", "paymaya", "qrph"] } }, { headers: { "Cache-Control": "no-store" } });
}
