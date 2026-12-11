import { NextRequest, NextResponse } from "next/server";
import { createStaffSession, passwordsMatch, readStaffCredentials, STAFF_SESSION_COOKIE, STAFF_SESSION_SECONDS } from "@/lib/staff-session";

export async function POST(req: NextRequest) {
  const credentials = readStaffCredentials();
  if (!credentials) {
    return NextResponse.json({ error: "Staff sign-in is unavailable. Contact the venue administrator." }, { status: 503 });
  }

  const body = await req.json().catch(() => null) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) {
    return NextResponse.json({ error: "Enter your staff email and password." }, { status: 400 });
  }
  if (!passwordsMatch(credentials.password, password) || email !== credentials.email) {
    return NextResponse.json({ error: "The staff email or password is incorrect." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(STAFF_SESSION_COOKIE, createStaffSession(credentials), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: STAFF_SESSION_SECONDS,
  });
  return response;
}
