import { NextRequest, NextResponse } from "next/server";
import { paymongoConfig, verifyPaymongoSignature } from "@/lib/paymongo";
import { readDb } from "@/lib/store";
import { syncPayment } from "@/lib/payment-workflow";

export async function POST(req: NextRequest) {
  const config = paymongoConfig();
  if (!config) return NextResponse.json({ error: "Payments unavailable." }, { status: 503 });
  const raw = await req.text();
  if (!verifyPaymongoSignature(raw, req.headers.get("paymongo-signature"), config.webhookSecret, config.livemode)) return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  try {
    const payload = JSON.parse(raw);
    const event = payload.data?.attributes ?? (payload.event_type === "send.webhook" ? payload.data : undefined);
    if (event?.type !== "checkout_session.payment.paid") return NextResponse.json({ received: true });
    if (event.livemode !== config.livemode) return NextResponse.json({ error: "Wrong environment." }, { status: 400 });
    const session = event.data;
    const reference = session?.attributes?.reference_number;
    const booking = (await readDb()).bookings.find((entry) => entry.reference === reference);
    // This account may serve other apps. Ignore sessions not created here.
    if (!booking?.checkout) return NextResponse.json({ received: true });
    if (booking.checkout.sessionId && booking.checkout.sessionId !== session.id) return NextResponse.json({ error: "Session mismatch." }, { status: 400 });
    // Re-fetch from PayMongo; signed notifications are triggers, not client proof.
    await syncPayment(booking.reference);
    return NextResponse.json({ received: true });
  } catch {
    // A non-2xx response makes PayMongo retry transient storage/provider errors.
    return NextResponse.json({ error: "Payment update could not be saved. Retry delivery." }, { status: 503 });
  }
}
