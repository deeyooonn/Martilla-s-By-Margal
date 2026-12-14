import { createHmac, timingSafeEqual } from "node:crypto";

export const PAYMENT_METHODS = ["card", "gcash", "paymaya", "qrph"] as const;

export function paymongoConfig() {
  const key = process.env.PAYMONGO_SECRET_KEY?.trim();
  const webhookSecret = process.env.PAYMONGO_WEBHOOK_SECRET?.trim();
  const rawUrl = process.env.MARTILAS_APP_URL;
  // Hosted payments require shared storage on Vercel.
  if ((process.env.VERCEL && process.env.MARTILAS_DATABASE !== "firestore") || !key || !/^sk_(test|live)_/.test(key) || !webhookSecret || !rawUrl) return null;
  let origin: string;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" && !(key.startsWith("sk_test_") && url.hostname === "localhost")) return null;
    origin = url.origin;
  } catch { return null; }
  const methods = (process.env.PAYMONGO_PAYMENT_METHODS || "card,gcash,paymaya,qrph").split(",").map((method) => method.trim());
  if (!methods.length || methods.some((method) => !(PAYMENT_METHODS as readonly string[]).includes(method))) return null;
  return { key, webhookSecret, origin, methods, livemode: key.startsWith("sk_live_") };
}

export interface CheckoutSession {
  id: string;
  attributes: {
    checkout_url?: string;
    reference_number: string;
    livemode: boolean;
    status: string;
    payments?: { id: string; attributes: { status: string; amount: number; currency: string; livemode: boolean; paid_at?: number } }[];
  };
}

export class PaymongoError extends Error {
  constructor(public status: number) { super("PayMongo could not complete this request. Please try again shortly."); }
}

export async function paymongoRequest(endpoint: string, body?: unknown, idempotencyKey?: string): Promise<CheckoutSession> {
  const config = paymongoConfig();
  if (!config) throw new Error("Online payments are being set up. Please contact the venue.");
  const response = await fetch(`https://api.paymongo.com/${endpoint}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Basic ${Buffer.from(config.key + ":").toString("base64")}`, "Content-Type": "application/json", ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store", signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new PaymongoError(response.status);
  const payload = await response.json();
  if (!payload.data?.id || !payload.data?.attributes) throw new Error("Unexpected payment response. Please try again shortly.");
  return payload.data;
}

export function validCheckoutUrl(value: string | undefined): value is string {
  if (!value) return false;
  try { const url = new URL(value); return url.protocol === "https:" && url.hostname === "checkout.paymongo.com" && !url.username && !url.password; }
  catch { return false; }
}

export function verifyPaymongoSignature(raw: string, header: string | null, secret: string, livemode: boolean, now = Date.now()) {
  const parts = Object.fromEntries((header || "").split(",").map((part) => part.trim().split("=")));
  const timestamp = parts.t;
  const signature = parts[livemode ? "li" : "te"];
  if (!/^\d+$/.test(timestamp || "") || !/^[a-f0-9]{64}$/i.test(signature || "") || Math.abs(now / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${raw}`).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}
