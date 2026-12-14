import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const STAFF_SESSION_COOKIE = "martilas_staff_session";
export const STAFF_SESSION_SECONDS = 60 * 60 * 12;

export function readStaffCredentials() {
  const email = process.env.MARTILAS_STAFF_EMAIL?.trim().toLowerCase();
  const password = process.env.MARTILAS_STAFF_PASSWORD;
  const secret = process.env.MARTILAS_STAFF_SESSION_SECRET;
  return email && password && secret && secret.length >= 32 ? { email, password, secret } : null;
}

export function passwordsMatch(expected: string, supplied: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(expected), digest(supplied));
}

function sign(expiry: string, credentials: NonNullable<ReturnType<typeof readStaffCredentials>>) {
  return createHmac("sha256", credentials.secret)
    .update(JSON.stringify([credentials.email, credentials.password, expiry]))
    .digest();
}

export function createStaffSession(credentials: NonNullable<ReturnType<typeof readStaffCredentials>>) {
  const expiry = String(Math.floor(Date.now() / 1000) + STAFF_SESSION_SECONDS);
  return expiry + "." + sign(expiry, credentials).toString("hex");
}

export function hasStaffSession(session: string | undefined) {
  // Temporary preview access: explicitly enabled locally and never in production.
  if (process.env.NODE_ENV === "development" && process.env.MARTILAS_DEV_ADMIN_BYPASS === "true") return true;
  const credentials = readStaffCredentials();
  const match = session?.match(/^(\d{1,12})\.([0-9a-f]{64})$/);
  if (!credentials || !match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  return timingSafeEqual(sign(match[1], credentials), Buffer.from(match[2], "hex"));
}

export function requireStaff(request: NextRequest) {
  if (hasStaffSession(request.cookies.get(STAFF_SESSION_COOKIE)?.value)) return null;
  return NextResponse.json({ error: "Staff sign-in is required." }, { status: 401 });
}
