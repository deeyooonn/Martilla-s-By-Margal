import { NextRequest, NextResponse } from "next/server";
import { accessDocument, getStaffSession, sameOrigin, STAFF_SESSION_COOKIE } from "@/lib/staff-session";
import { changeAccess, resolveMember, type StaffAccess } from "@/lib/staff-access";
import { getFirestore } from "@/lib/firestore";
export async function GET(request: NextRequest) {
 const session = await getStaffSession(request.cookies.get(STAFF_SESSION_COOKIE)?.value);
 if (!session) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
 const state = (await accessDocument().get()).data() as StaffAccess;
 return NextResponse.json({ email: session.email, role: session.role, ownerEmail: state.ownerEmail, transferTo: state.transferTo, members: session.role === "owner" ? state.members.map(({ email, role, uid }) => ({ email, role, joined: Boolean(uid) })) : [] }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: NextRequest) {
 if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
 const session = await getStaffSession(request.cookies.get(STAFF_SESSION_COOKIE)?.value);
 if (!session) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
 try {
  const body = await request.json();
  if (typeof body.action !== "string" || (body.email !== undefined && typeof body.email !== "string")) return NextResponse.json({ error: "Invalid account action." }, { status: 400 });
  if (["transfer", "accept"].includes(body.action) && Date.now() / 1000 - session.authTime > 300) return NextResponse.json({ error: "Sign out and sign in again before transferring ownership." }, { status: 403 });
  await getFirestore().runTransaction(async transaction => {
   const doc = accessDocument(); const state = (await transaction.get(doc)).data() as StaffAccess;
   if (!resolveMember(state, session.uid, session.email, session.grant)) throw new Error("Your access has changed. Sign in again.");
   changeAccess(state, session, body.action, body.email);
   transaction.set(doc, state);
   transaction.set(doc.collection("audit").doc(), { actor: session.email, action: body.action, target: body.email || null, at: new Date().toISOString() });
  });
  return NextResponse.json({ ok: true });
 } catch (cause) { return NextResponse.json({ error: cause instanceof Error ? cause.message : "Unable to update access." }, { status: 403 }); }
}
