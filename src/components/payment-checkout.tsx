"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard, Wallet, QrCode, LockKeyhole, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import type { PublicBooking } from "@/lib/public-booking";
import { VENUE_CONFIG } from "@/config/venue";

export interface PaymentAvailability { ready: boolean; testMode: boolean; methods: string[] }
const choices = [
  { id: "card", label: "Debit / credit card", detail: "Pay with your card", icon: CreditCard },
  { id: "gcash", label: "GCash", detail: "Use your GCash wallet", icon: Wallet },
  { id: "paymaya", label: "Maya", detail: "Use your Maya wallet", icon: Wallet },
  { id: "qrph", label: "QR Ph", detail: "Scan with a supported app", icon: QrCode },
];

export function PaymentCheckout({ booking, availability, secondsLeft, refreshFailed }: { booking: PublicBooking; availability?: PaymentAvailability; secondsLeft: number; refreshFailed: boolean }) {
  const reduceMotion = useShouldReduceMotion();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const disabled = opening || refreshFailed || secondsLeft <= 0 || !availability?.ready || booking.paymentReview;
  const openCheckout = async () => {
    if (disabled) return;
    setOpening(true); setError("");
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(booking.reference)}/checkout`, { method: "POST" });
      const data = await response.json() as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error || "Unable to open checkout. Please try again.");
      const url = new URL(data.url);
      if (url.protocol !== "https:" || url.hostname !== "checkout.paymongo.com") throw new Error("Unable to open secure checkout.");
      window.location.assign(url.href);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Connection lost. Please try again."); setOpening(false); }
  };
  return <>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="font-display text-2xl text-navy-900">Make it your court</h2><p className="mt-1 text-sm text-slate-600">Complete your payment with PayMongo.</p></div>
      <span className="rounded-control border border-concrete-200 px-3 py-2 text-sm font-semibold tabular-nums text-navy-900">{Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")} left</span>
    </div>
    <div className="my-5 flex items-center justify-between gap-3 border-y border-concrete-200 py-3 text-sm"><span className="text-slate-600">Session total</span><strong className="text-navy-900">{booking.amountLabel}</strong></div>
    <p className="mb-3 text-sm font-medium text-navy-900">Choose how to pay on the next screen</p>
    <ul className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2" aria-label="Payment methods at checkout">
      {choices.filter((choice) => !availability || availability.methods.includes(choice.id)).map(({ id, label, detail, icon: Icon }) => <li key={id} className="flex items-start gap-3 rounded-control border border-concrete-200 bg-surface p-4">
        <Icon className="mt-0.5 size-5 shrink-0 text-blue-700" strokeWidth={1.75} aria-hidden="true" />
        <div><p className="text-sm font-semibold text-navy-900">{label}</p><p className="mt-1 text-xs leading-relaxed text-slate-600">{detail}</p></div>
      </li>)}
    </ul>
    {availability?.testMode && <p role="status" className="mt-4 text-sm text-slate-600">Test checkout — use PayMongo test payment details. No real payment is collected.</p>}
    {!availability?.ready && <p role="status" className="mt-4 text-sm text-slate-600">Online payments are being set up. Please contact the venue before paying.</p>}
    {refreshFailed && <p role="alert" className="mt-4 text-sm text-error-600">Your booking could not refresh. Wait for the connection to return before paying.</p>}
    {secondsLeft <= 0 && <p role="status" className="mt-4 text-sm text-error-600">Your payment window has ended. Checking any payment in progress before releasing the slot. Do not start another payment.</p>}
    {booking.paymentReview && <p role="alert" className="mt-4 text-sm text-error-600">The venue is reviewing your payment. Please do not pay again.</p>}
    {error && <p role="alert" className="mt-4 text-sm text-error-600">{error}</p>}
    <motion.button type="button" disabled={Boolean(disabled)} whileTap={reduceMotion || disabled ? undefined : { scale: 0.98 }} onClick={openCheckout} className="primary-action mt-5 w-full gap-2 disabled:cursor-not-allowed disabled:opacity-50">
      {opening ? "Opening secure checkout…" : "Pay with PayMongo"}<ArrowUpRight className="size-4" aria-hidden="true" />
    </motion.button>
    <p className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-600"><LockKeyhole className="size-3.5" aria-hidden="true" />Payment details stay with PayMongo.</p>
    {booking.paymentExpiresAt && <p className="mt-5 text-xs leading-relaxed text-slate-600">Pay before {new Date(booking.paymentExpiresAt).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" })} (Manila time). New payment windows last {VENUE_CONFIG.holdMinutes} minutes from acceptance, or until the session starts if sooner. Follow the deadline shown above. Your booking confirms automatically after payment.</p>}
    <Link href="/contact" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-blue-700 underline underline-offset-4">Need help? Contact the venue</Link>
  </>;
}
