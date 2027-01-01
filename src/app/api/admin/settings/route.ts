import { validRateSchedule } from "@/lib/rates";
import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb, withDbTransaction, type VenueSettingsState } from "@/lib/store";

export async function GET(req: NextRequest) {
  const denied = await requireStaff(req, true);
  if (denied) return denied;
  const db = await readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(req: NextRequest) {
  const denied = await requireStaff(req, true);
  if (denied) return denied;
  try {
    const body = (await req.json()) as Partial<VenueSettingsState>;
    for (const qr of [body.gcashQr, body.mayaQr]) {
      if (qr !== undefined && (typeof qr !== "string" || qr.length > 1500000 || (qr !== "" && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(qr)))) return NextResponse.json({ error: "Choose a PNG, JPEG or WebP QR image under 1 MB." }, { status: 400 });
    }
    if (body.rateSchedule !== undefined && !validRateSchedule(body.rateSchedule)) return NextResponse.json({ error: "Enter valid prices and a night start time." }, { status: 400 });
    return await withDbTransaction((db) => {
    db.settings = {
      ...db.settings,
      ...body,
    };
    return NextResponse.json({ ok: true, settings: db.settings });
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to save settings." },
      { status: 400 }
    );
  }
}
