import { NextRequest, NextResponse } from "next/server";
import { getStaffSession, STAFF_SESSION_COOKIE } from "@/lib/staff-session";
export async function GET(request: NextRequest) {
 const session = await getStaffSession(request.cookies.get(STAFF_SESSION_COOKIE)?.value);
 return NextResponse.json({ role: session?.role ?? null }, { headers: { "Cache-Control": "no-store" } });
}
