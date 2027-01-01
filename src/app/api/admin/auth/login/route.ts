import { NextRequest, NextResponse } from "next/server";
import { createGoogleSession, revokeStaffSession, sameOrigin, STAFF_SESSION_COOKIE, STAFF_SESSION_SECONDS } from "@/lib/staff-session";
export async function POST(request: NextRequest) {
 if (!sameOrigin(request)) return NextResponse.json({ error: "Open sign-in from the venue website." }, { status: 403 });
 try {
  const body = await request.json();
  if (typeof body.idToken !== "string" || body.idToken.length > 10000) return NextResponse.json({ error: "Google sign-in is required." }, { status: 400 });
  const session = await createGoogleSession(body.idToken);
  await revokeStaffSession(request.cookies.get(STAFF_SESSION_COOKIE)?.value);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(STAFF_SESSION_COOKIE, session, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: STAFF_SESSION_SECONDS });
  return response;
 } catch { return NextResponse.json({ error: "Sign-in failed. Use the Google account approved by the super admin, or ask them to add your email." }, { status: 403 }); }
}
