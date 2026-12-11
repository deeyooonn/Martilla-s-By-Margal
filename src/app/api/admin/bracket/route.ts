import { requireStaff } from "@/lib/staff-session";
import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";

export async function GET(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  const db = readDb();
  return NextResponse.json({ matches: db.matches });
}

export async function PATCH(req: NextRequest) {
  const denied = requireStaff(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as { matchId?: string };
    if (!body.matchId) {
      return NextResponse.json({ error: "Missing matchId." }, { status: 400 });
    }
    const db = readDb();
    db.matches = db.matches.map((m) =>
      m.id === body.matchId
        ? { ...m, court: m.court === "MARTA" ? "NILA" : "MARTA" }
        : m
    );
    writeDb(db);
    return NextResponse.json({ matches: db.matches });
  } catch {
    return NextResponse.json(
      { error: "Unable to update bracket." },
      { status: 400 }
    );
  }
}
