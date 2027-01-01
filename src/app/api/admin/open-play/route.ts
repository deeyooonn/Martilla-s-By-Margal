import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/staff-session";
import { withDbTransaction } from "@/lib/store";
import { setOpenPlay } from "@/lib/booking-workflow";

export async function POST(req: NextRequest) {
  const denied = await requireStaff(req);
  if (denied) return denied;
  try {
    const input = await req.json();
    const result = await withDbTransaction((db) => setOpenPlay(db, input));
    return NextResponse.json(result, { status: result.ok ? 200 : 409 });
  } catch {
    return NextResponse.json({ error: "Unable to update open play. Please try again." }, { status: 400 });
  }
}
