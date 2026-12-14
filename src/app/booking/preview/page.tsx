"use client";

import Link from "next/link";
import { HubShell } from "@/components/hub-shell";
import { PaymentCheckout } from "@/components/payment-checkout";

export default function PaymentPreviewPage() {
  return <HubShell activeView="lookup"><div className="max-w-2xl">
    <p className="mb-3 text-sm font-medium text-blue-700">Payment preview · No reservation or charge</p>
    <h1 className="font-display text-3xl text-navy-900">Your accepted booking</h1>
    <p className="mt-2 text-sm text-slate-600">This shows the payment step customers see after the venue accepts a request. Actual rates and available payment methods will come from the venue’s setup.</p>
    <section className="mt-6 rounded-card border border-concrete-200 bg-paper-50 p-5 sm:p-8">
      <PaymentCheckout booking={{ reference: "PREVIEW", court: "MARTA", dateLabel: "", timeLabel: "", status: "Awaiting Payment", amountLabel: "Venue rate", paymentMethod: "PayMongo" }} availability={{ ready: false, testMode: false, methods: ["card", "gcash", "paymaya", "qrph"] }} secondsLeft={3600} refreshFailed={false} />
    </section>
    <Link href="/hub" className="outline-action mt-5">Back to booking</Link>
  </div></HubShell>;
}
