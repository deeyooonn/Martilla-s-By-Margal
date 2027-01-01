import { NextRequest, NextResponse } from "next/server";
import { revokeStaffSession, sameOrigin, STAFF_SESSION_COOKIE } from "@/lib/staff-session";
export async function POST(request: NextRequest) {
 if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
 await revokeStaffSession(request.cookies.get(STAFF_SESSION_COOKIE)?.value);
 const response = NextResponse.json({ ok: true }); response.cookies.delete(STAFF_SESSION_COOKIE); return response;
}
