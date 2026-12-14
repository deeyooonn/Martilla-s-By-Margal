import { randomUUID } from "node:crypto";
import type { BookingRecord } from "@/data/mock-schedule";
import { expireHolds, occupy, overlaps, resolveCompetingRequests } from "@/lib/booking-workflow";
import { readDb, withDbTransaction, type DatabaseState } from "@/lib/store";
import { paymongoConfig, paymongoRequest, PaymongoError, validCheckoutUrl, type CheckoutSession } from "@/lib/paymongo";

// Apply only provider-retrieved data, never a redirect or a client-supplied amount.
export function applyCheckout(db: DatabaseState, reference: string, session: CheckoutSession, now = new Date()) {
  const booking = db.bookings.find((entry) => entry.reference === reference);
  const checkout = booking?.checkout;
  if (!booking || !checkout || checkout.sessionId !== session.id) throw new Error("Checkout does not match this booking.");
  if (session.attributes.reference_number !== reference || session.attributes.livemode !== checkout.livemode) throw new Error("Checkout reference or mode does not match.");
  const paid = session.attributes.payments?.find((payment) => payment.attributes.status === "paid");
  checkout.checkedAt = now.toISOString();
  if (paid) {
    if (checkout.paymentId === paid.id) return;
    if (paid.attributes.currency !== "PHP" || paid.attributes.amount !== checkout.amount || paid.attributes.livemode !== checkout.livemode) {
      checkout.review = "Payment amount, currency or mode does not match. Review in PayMongo before resolving.";
      booking.statusReason = "Your payment needs a review by the venue. Please do not pay again.";
      return;
    }
    checkout.paymentId = paid.id;
    checkout.closed = true;
    const conflict = db.bookings.some((other) => other.reference !== reference && overlaps(other, booking) && ["Confirmed", "Awaiting Payment"].includes(other.status));
    const slotConflict = db.slots.some((slot) => slot.reference !== reference && slot.dateLabel === booking.dateLabel && slot.timeLabel === booking.timeLabel && (booking.court === "BOTH" || booking.court === slot.court) && slot.status !== "Available");
    if (conflict || slotConflict || !["Awaiting Payment", "Expired"].includes(booking.status)) {
      checkout.review = "Payment received but the booking cannot be confirmed. Arrange a refund or another slot with the customer.";
      booking.statusReason = "Payment received. Please contact the venue to resolve your reservation. Do not pay again.";
      return;
    }
    booking.status = "Confirmed";
    booking.confirmedAt = now.toISOString();
    booking.statusReason = "Payment received through PayMongo. Your booking is confirmed.";
    occupy(db, booking, "Booked");
    resolveCompetingRequests(db, booking);
  } else if (session.attributes.status === "expired") {
    checkout.closed = true;
    if (booking.status === "Awaiting Payment") {
      booking.status = "Expired";
      booking.statusReason = "Your payment window ended. The slot is open again and the venue can accept another request.";
      db.slots = db.slots.filter((slot) => slot.reference !== reference);
    }
  }
}

async function recoverSession(booking: BookingRecord) {
  const checkout = booking.checkout!;
  if (checkout.sessionId) return paymongoRequest(`v1/checkout_sessions/${encodeURIComponent(checkout.sessionId)}`);
  // PayMongo retains idempotency keys for 24 hours. Never recreate an uncertain
  // session after that retention period; it needs reconciliation in the dashboard.
  if (Date.now() - Date.parse(checkout.createdAt) > 23 * 3600000) throw new Error("Checkout recovery needs venue assistance. Do not create another payment.");
  let session: CheckoutSession;
  try { session = await paymongoRequest("v2/checkout_sessions", checkout.request, checkout.key); }
  catch (error) {
    if (error instanceof PaymongoError && [400, 401, 403, 422].includes(error.status)) {
      await withDbTransaction((db) => {
        const current = db.bookings.find((entry) => entry.reference === booking.reference)?.checkout;
        if (current?.key === checkout.key && !current.sessionId) {
          current.closed = true;
          current.review = "PayMongo rejected checkout creation. Check the account settings and configured payment methods.";
        }
      });
    }
    throw error;
  }
  if (!validCheckoutUrl(session.attributes.checkout_url)) throw new Error("Invalid checkout address returned by PayMongo.");
  await withDbTransaction((db) => {
    const current = db.bookings.find((entry) => entry.reference === booking.reference)?.checkout;
    if (!current || current.key !== checkout.key) throw new Error("Checkout changed. Refresh the booking.");
    current.sessionId = session.id;
    current.url = session.attributes.checkout_url;
  });
  return session;
}

export async function syncPayment(reference: string, close = false) {
  const booking = (await readDb()).bookings.find((entry) => entry.reference === reference);
  if (!booking?.checkout || booking.checkout.closed || booking.checkout.review) return;
  let session = await recoverSession(booking);
  const deadlinePassed = Date.parse(booking.paymentExpiresAt || "") <= Date.now();
  if ((close || deadlinePassed) && session.attributes.status !== "expired" && !session.attributes.payments?.some((payment) => payment.attributes.status === "paid")) {
    try { session = await paymongoRequest(`v1/checkout_sessions/${encodeURIComponent(session.id)}/expire`, {}); }
    catch (error) {
      if (!(error instanceof PaymongoError) || error.status !== 400) throw error;
      // Paid or processing sessions cannot be expired. Keep the slot reserved.
      session = await paymongoRequest(`v1/checkout_sessions/${encodeURIComponent(session.id)}`);
    }
  }
  await withDbTransaction((db) => applyCheckout(db, reference, session));
}

export async function reconcilePayments() {
  if (!paymongoConfig()) return;
  const overdue = (await readDb()).bookings.filter((booking) => booking.checkout && !booking.checkout.closed && !booking.checkout.review && Date.parse(booking.paymentExpiresAt || "") <= Date.now());
  // Bound a scheduled request's work. Failed sessions remain held for retry.
  const results = await Promise.allSettled(overdue.slice(0, 10).map((booking) => syncPayment(booking.reference)));
  return { checked: results.length, failed: results.filter((result) => result.status === "rejected").length };
}

export async function startCheckout(reference: string) {
  const config = paymongoConfig();
  if (!config) throw new Error("Online payments are being set up. Please contact the venue.");
  const booking = await withDbTransaction((db) => {
    expireHolds(db);
    const target = db.bookings.find((entry) => entry.reference === reference);
    if (!target || target.status !== "Awaiting Payment" || Date.parse(target.paymentExpiresAt || "") <= Date.now()) throw new Error("This booking is not available for payment. Refresh its status.");
    if (target.checkout?.review || target.checkout?.closed) throw new Error("This payment needs venue assistance. Please do not pay again.");
    if (!target.checkout) {
      const amount = Math.round((target.quotedAmount ?? 0) * 100);
      if (!Number.isSafeInteger(amount) || amount < 2000) throw new Error("The venue needs to set a valid payment amount before checkout.");
      const returnUrl = `${config.origin}/booking/${encodeURIComponent(reference)}`;
      target.checkout = {
        key: randomUUID(), createdAt: new Date().toISOString(), amount, livemode: config.livemode,
        request: { data: { attributes: {
          line_items: [{ name: `${target.court === "BOTH" ? "MARTA + NILA" : target.court} court booking`, description: `${target.dateLabel} · ${target.timeLabel}`, amount, currency: "PHP", quantity: 1 }],
          payment_method_types: config.methods, reference_number: reference,
          success_url: returnUrl, cancel_url: returnUrl, send_email_receipt: false, show_line_items: true,
          metadata: { booking_reference: reference },
        } } },
      };
      target.paymentMethod = "PayMongo";
    }
    if (target.checkout.livemode !== config.livemode) throw new Error("Payment environment changed. Contact the venue.");
    return structuredClone(target);
  });
  await recoverSession(booking);
  await syncPayment(reference);
  const current = (await readDb()).bookings.find((entry) => entry.reference === reference)!;
  if (current.status !== "Awaiting Payment" || current.checkout?.closed || current.checkout?.review || Date.parse(current.paymentExpiresAt || "") <= Date.now() || !validCheckoutUrl(current.checkout?.url)) throw new Error("Payment status changed. Refresh your booking before continuing.");
  return current.checkout.url;
}
