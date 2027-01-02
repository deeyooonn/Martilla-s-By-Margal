"use client";
import { useEffect, useState } from "react";
import { HubShell } from "@/components/hub-shell";
interface Duty { onDuty: boolean; recentlyActive: boolean; totalMs: number }
const hours = (ms: number) => new Intl.NumberFormat("en-PH", { maximumFractionDigits: 2 }).format(ms / 3_600_000);
interface Access { duty: Duty; email: string; role: string; ownerEmail: string; transferTo: string | null; members: (Duty & { email: string; role: string; joined: boolean })[] }
export default function Accounts() {
 const [access, setAccess] = useState<Access | null>(null); const [email, setEmail] = useState(""); const [recipient, setRecipient] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [message, setMessage] = useState("");
 async function refresh() { const response = await fetch("/api/admin/accounts", { cache: "no-store" }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setAccess(data); }
 useEffect(() => {
  refresh().catch(error => setError(error.message));
  const timer = window.setInterval(() => { if (document.visibilityState === "visible") void refresh().catch(() => {}); }, 30_000);
  return () => window.clearInterval(timer);
 }, []);
 async function updateDuty(action: "start" | "end", email?: string) {
  if (busy) return;
  setBusy(true); setError(""); setMessage("");
  try {
   const response = await fetch("/api/admin/duty", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, email }) });
   if (!response.ok) throw new Error("Unable to update duty status.");
   await refresh();
   setMessage(action === "start" ? "Duty started." : "Duty ended.");
  } catch (error) {
   setError(error instanceof Error ? error.message : "Unable to update duty status.");
  } finally { setBusy(false); }
 }
 async function action(action: string, email?: string) {
  if (busy) return; setBusy(true); setError(""); setMessage("");
  try { const response = await fetch("/api/admin/accounts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, email }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); await refresh(); setMessage("Access updated."); setEmail(""); }
  catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to save changes."); } finally { setBusy(false); }
 }
 return <HubShell activeView="staff">
 <div className="mx-auto w-full max-w-3xl"><h1 className="font-display text-3xl">Staff accounts</h1>
 {error && <p role="alert" className="mt-4 text-error-600">{error}</p>}{message && <p role="status" className="mt-4 text-slate-600">{message}</p>}
 {!access && !error && <p role="status" className="mt-4">Loading accounts...</p>}
 {access && <><p className="mt-3 break-all text-sm text-slate-600">Signed in as {access.email}.{access.email !== access.ownerEmail && <> Super admin: {access.ownerEmail}.</>}</p>
 <section className="surface-panel mt-6 p-5">
  <h2 className="font-display text-xl">My duty hours</h2>
  <p className="mt-2 text-sm"><span className={access.duty.onDuty ? "text-success-900" : "text-slate-600"}>{access.duty.onDuty ? "On duty" : "Off duty"}</span> ? {hours(access.duty.totalMs)} hours total</p>
  <p className="mt-2 text-sm text-slate-600">Start duty when you begin work and end it when you finish. Signing out keeps your shift running.</p>
  <button disabled={busy} onClick={() => updateDuty(access.duty.onDuty ? "end" : "start")} className="workspace-action mt-4">{access.duty.onDuty ? "End duty" : "Start duty"}</button>
 </section>
 {access.transferTo === access.email && <section className="surface-panel mt-6 p-5"><h2 className="font-display text-xl">Ownership transfer</h2><p className="mt-2 text-sm">You have been nominated as the new super admin. Accepting gives you control of staff accounts and venue settings. The previous owner keeps staff access until you remove it.</p><button disabled={busy} onClick={() => action("accept")} className="workspace-action mt-4">Accept ownership</button></section>}
 {access.role === "owner" ? <>
 <section className="surface-panel mt-6 p-5"><h2 className="font-display text-xl">Add staff access</h2><p className="mt-2 text-sm text-slate-600">Add their Google account email, then share the staff sign-in link with them. They can manage bookings and schedules. No email is sent automatically.</p>
 <form className="mt-4 flex flex-wrap gap-3" onSubmit={event => { event.preventDefault(); action("invite", email); }}><label className="min-w-0 basis-full sm:basis-0 flex-1 text-sm">Google account email<input type="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} className="mt-1 block min-h-11 w-full rounded-control border border-concrete-200 bg-surface px-3" /></label><button disabled={busy} className="workspace-action self-end">Add staff</button></form>
 <ul className="mt-5 divide-y divide-concrete-200">{access.members.map(member => <li key={member.email} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="break-all text-sm">{member.email}</p><p className="text-xs text-slate-600">{member.role === "owner" ? "Super admin" : "Staff"} - {member.joined ? "Has signed in" : "Awaiting first sign-in"}</p>
 <p className="mt-1 flex flex-wrap items-center gap-2 text-xs"><span className={member.recentlyActive ? "rounded bg-success-50 px-2 py-1 text-success-900" : "text-slate-600"}>{member.recentlyActive ? "Recently online" : "Inactive"}</span><span className={member.onDuty ? "rounded bg-held-bg px-2 py-1 text-ink-900" : "text-slate-600"}>{member.onDuty ? "On duty" : "Off duty"}</span><span className="tabular-nums">{hours(member.totalMs)} hours</span></p></div>
 {member.onDuty && member.email !== access.email && <button disabled={busy} className="outline-action" onClick={() => updateDuty("end", member.email)}>End duty</button>}{member.role !== "owner" && <button disabled={busy} className="danger-action" onClick={() => { if (window.confirm(`Remove access for ${member.email}?`)) action("remove", member.email); }}>Remove access</button>}</li>)}</ul></section>
 <section className="surface-panel mt-6 p-5"><h2 className="font-display text-xl">Transfer ownership</h2><p className="mt-2 text-sm text-slate-600">The recipient must sign in and accept. You remain super admin until then. You keep staff access after the transfer. Sign in again if your current sign-in is more than five minutes old.</p>
 {access.transferTo && <div className="mt-4"><p className="break-all text-sm">Waiting for {access.transferTo} to accept.</p><button disabled={busy} className="outline-action mt-2" onClick={() => action("cancelTransfer")}>Cancel transfer</button></div>}
 <form className="mt-4 flex flex-wrap gap-3" onSubmit={event => { event.preventDefault(); if (window.confirm(`Nominate ${recipient} as the new super admin?`)) action("transfer", recipient); }}><label className="min-w-0 basis-full sm:basis-0 flex-1 text-sm">New owner's Google account<input type="email" required maxLength={254} value={recipient} onChange={event => setRecipient(event.target.value)} className="mt-1 block min-h-11 w-full rounded-control border border-concrete-200 bg-surface px-3" /></label><button disabled={busy} className="outline-action self-end">Nominate owner</button></form></section>
 </> : <p className="mt-6 text-sm text-slate-600">You can manage bookings and schedules. Contact the super admin to change staff access or venue settings.</p>}
 <button className="outline-action mt-6" onClick={async () => { const response = await fetch("/api/admin/auth/logout", { method: "POST" }); if (response.ok) window.location.assign("/admin/login"); else setError("Unable to sign out. Please try again."); }}>Sign out</button>
 </>}
 </div></HubShell>;
}
