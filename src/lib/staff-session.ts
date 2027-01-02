import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, venueDocument } from "@/lib/firestore";
import { bindIdentity, initialAccess, resolveMember, type StaffAccess } from "@/lib/staff-access";
export const STAFF_SESSION_COOKIE = "martilas_staff_session";
export const STAFF_SESSION_SECONDS = 60 * 60 * 24 * 30;
const INITIAL_OWNER = "diondeguzman0@gmail.com";
export const accessDocument = () => venueDocument().collection("config").doc("staffAccess");
const sessions = () => venueDocument().collection("staffSessions");
const sessionId = (token: string) => createHash("sha256").update(token).digest("hex");
export interface SessionData { uid: string; email: string; grant: string; expiresAt: number; authTime: number }
export async function createGoogleSession(idToken: string) {
 const app = getApps().find(app => app.name === "staff-auth") || initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID }, "staff-auth");
 const token = await getAuth(app).verifyIdToken(idToken);
 if (Date.now() / 1000 - token.auth_time > 300) throw new Error("Sign in again to start a fresh staff session.");
 const identity = { uid: token.uid, email: (token.email || "").toLowerCase(), verified: token.email_verified === true, provider: token.firebase.sign_in_provider };
 const sessionToken = randomBytes(32).toString("hex");
 await getFirestore().runTransaction(async transaction => {
  const doc = accessDocument(); const snapshot = await transaction.get(doc);
  const state = snapshot.exists ? snapshot.data() as StaffAccess : initialAccess(INITIAL_OWNER);
  const member = bindIdentity(state, identity);
  transaction.set(doc, state);
  transaction.set(sessions().doc(sessionId(sessionToken)), { uid: identity.uid, email: identity.email, grant: member.grant, expiresAt: Date.now() + STAFF_SESSION_SECONDS * 1000, authTime: token.auth_time } satisfies SessionData);
 });
 return sessionToken;
}
export async function getStaffSession(token?: string) {
 if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
 const session = (await sessions().doc(sessionId(token)).get()).data() as SessionData | undefined;
 if (!session || session.expiresAt <= Date.now()) return null;
 const access = (await accessDocument().get()).data() as StaffAccess | undefined;
 const member = access && resolveMember(access, session.uid, session.email, session.grant);
 return member ? { ...session, role: member.role } : null;
}
export async function revokeStaffSession(token?: string) {
 if (token && /^[a-f0-9]{64}$/.test(token)) await sessions().doc(sessionId(token)).delete();
}
export function sameOrigin(request: NextRequest) {
 return request.headers.get("origin") === request.nextUrl.origin && request.headers.get("sec-fetch-site") !== "cross-site";
}
export async function requireStaff(request: NextRequest, ownerOnly = false) {
 if (!["GET", "HEAD"].includes(request.method) && !sameOrigin(request)) return NextResponse.json({ error: "Open this action from the staff portal." }, { status: 403 });
 const session = await getStaffSession(request.cookies.get(STAFF_SESSION_COOKIE)?.value);
 if (!session) return NextResponse.json({ error: "Staff sign-in is required." }, { status: 401 });
 if (ownerOnly && session.role !== "owner") return NextResponse.json({ error: "Only the super admin can change venue settings." }, { status: 403 });
 return null;
}
