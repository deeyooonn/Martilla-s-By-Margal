import { NextRequest, NextResponse } from "next/server";
import { getFirestore } from "@/lib/firestore";
import { dutyStatus, endDuty, resolveMember, type StaffAccess } from "@/lib/staff-access";
import { accessDocument, getStaffSession, sameOrigin, STAFF_SESSION_COOKIE } from "@/lib/staff-session";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const session = await getStaffSession(request.cookies.get(STAFF_SESSION_COOKIE)?.value);
  if (!session) return NextResponse.json({ error: "Staff sign-in is required." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!["present", "start", "end"].includes(body?.action) ||
      (body.email !== undefined && (body.action !== "end" || typeof body.email !== "string"))) {
    return NextResponse.json({ error: "Choose a valid duty action." }, { status: 400 });
  }
  const result = await getFirestore().runTransaction(async transaction => {
    const document = accessDocument();
    const state = (await transaction.get(document)).data() as StaffAccess;
    const actor = resolveMember(state, session.uid, session.email, session.grant);
    if (!actor || (body.email && actor.role !== "owner")) return null;
    const member = body.email ? state.members.find(entry => entry.email === body.email) : actor;
    if (!member) return null;
    const now = Date.now();
    if (body.action === "present" && now - (actor.lastActiveAt ?? 0) < 45_000) return dutyStatus(member, now);
    actor.lastActiveAt = now;
    if (body.action === "start") member.dutyStartedAt ??= now;
    if (body.action === "end") endDuty(member, now);
    transaction.set(document, state);
    return dutyStatus(member, now);
  });
  return result ? NextResponse.json(result) : NextResponse.json({ error: "Duty access is unavailable." }, { status: 403 });
}
