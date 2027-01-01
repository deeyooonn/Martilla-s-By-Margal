import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET(req: NextRequest) {
  const denied = await requireStaff(req);
  if (denied) return denied;
  const db = await readDb();
  const pending = db.bookings.filter(
    (b) => ["Pending Approval", "Pending Verification", "Awaiting Payment"].includes(b.status)
  );
  return NextResponse.json({
    pending,
    all: db.bookings,
  });
}
