import { randomUUID } from "node:crypto";
export interface StaffIdentity { email: string; uid: string; verified: boolean; provider: string }
export interface StaffMember { email: string; uid?: string; role: "owner" | "staff"; grant: string; lastActiveAt?: number; dutyStartedAt?: number; dutyTotalMs?: number }
export interface StaffAccess { ownerEmail: string; members: StaffMember[]; transferTo: string | null }
export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export function initialAccess(email: string): StaffAccess {
 email = normalizeEmail(email);
 return { ownerEmail: email, members: [{ email, role: "owner", grant: randomUUID() }], transferTo: null };
}
export function bindIdentity(state: StaffAccess, identity: StaffIdentity) {
 if (!identity.verified || identity.provider !== "google.com") throw new Error("Sign in with a verified Google account.");
 const member = state.members.find(m => m.email === normalizeEmail(identity.email));
 if (!member || (member.uid && member.uid !== identity.uid)) throw new Error("This Google account has not been approved for staff access.");
 member.uid = identity.uid;
 return member;
}
export function resolveMember(state: StaffAccess, uid: string, email: string, grant: string) {
 return state.members.find(m => m.uid === uid && m.email === email && m.grant === grant) ?? null;
}
export function changeAccess(state: StaffAccess, actor: Pick<StaffIdentity, "uid" | "email">, action: string, rawEmail?: string) {
 const member = state.members.find(m => m.uid === actor.uid && m.email === actor.email);
 if (!member) throw new Error("Staff access is required.");
 if (action === "accept") {
  if (state.transferTo !== member.email) throw new Error("No ownership transfer is addressed to you.");
  for (const entry of state.members) entry.role = entry.email === member.email ? "owner" : "staff";
  state.ownerEmail = member.email; state.transferTo = null; return;
 }
 if (member.role !== "owner") throw new Error("Only the super admin can manage accounts.");
 if (action === "cancelTransfer") { state.transferTo = null; return; }
 const email = normalizeEmail(rawEmail || "");
 if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error("Enter a valid Google account email.");
 if (email === state.ownerEmail) throw new Error("Transfer ownership before removing the super admin.");
 if (action === "remove") {
  state.members = state.members.filter(m => m.email !== email);
  if (state.transferTo === email) state.transferTo = null;
 } else if (action === "invite" || action === "transfer") {
  if (state.members.length >= 30 && !state.members.some(m => m.email === email)) throw new Error("Remove an unused account before adding another.");
  if (!state.members.some(m => m.email === email)) state.members.push({ email, role: "staff", grant: randomUUID() });
  if (action === "transfer") state.transferTo = email;
 } else throw new Error("Unknown account action.");
}

export function dutyStatus(member: StaffMember, now: number) {
  return {
    onDuty: member.dutyStartedAt !== undefined,
    recentlyActive: member.lastActiveAt !== undefined && now - member.lastActiveAt < 180_000,
    totalMs: (member.dutyTotalMs ?? 0) + (member.dutyStartedAt === undefined ? 0 : Math.max(0, now - member.dutyStartedAt)),
  };
}

export function endDuty(member: StaffMember, now: number) {
  if (member.dutyStartedAt === undefined) return;
  member.dutyTotalMs = dutyStatus(member, now).totalMs;
  delete member.dutyStartedAt;
}
