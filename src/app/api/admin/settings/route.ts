import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb, type VenueSettingsState } from "@/lib/store";

export async function GET(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  const db = readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as Partial<VenueSettingsState>;
    const db = readDb();
    db.settings = {
      ...db.settings,
      ...body,
    };
    writeDb(db);
    return NextResponse.json({ ok: true, settings: db.settings });
  } catch {
    return NextResponse.json(
      { error: "Unable to save settings." },
      { status: 400 }
    );
  }
}
