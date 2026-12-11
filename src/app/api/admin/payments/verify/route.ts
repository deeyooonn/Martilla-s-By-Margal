import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as {
      reference?: string;
      action?: "confirm" | "cancel";
    };

    if (!body.reference || !body.action) {
      return NextResponse.json(
        { error: "Missing reference or action." },
        { status: 400 }
      );
    }

    const db = readDb();
    const target = db.bookings.find((b) => b.reference === body.reference);
    if (!target) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 }
      );
    }

    const nextStatus =
      body.action === "confirm" ? "Confirmed" : "Cancelled";

    db.bookings = db.bookings.map((b) =>
      b.reference === body.reference ? { ...b, status: nextStatus } : b
    );

    if (body.action === "cancel") {
      db.slots = db.slots.map((s) =>
        s.reference === body.reference
          ? { ...s, status: "Available", bookedBy: undefined, reference: undefined }
          : s
      );
    }

    writeDb(db);
    return NextResponse.json({ ok: true, bookings: db.bookings });
  } catch {
    return NextResponse.json(
      { error: "Unable to update payment status." },
      { status: 400 }
    );
  }
}
