"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, signInWithPopup, signOut, setPersistence, inMemoryPersistence } from "firebase/auth";
import { staffAuth } from "@/lib/firebase-client";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
export default function AdminLoginPage() {
 const router = useRouter(); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
 async function login() {
  if (busy) return; setBusy(true); setError("");
  const auth = staffAuth();
  try {
   await setPersistence(auth, inMemoryPersistence);
   const provider = new GoogleAuthProvider(); provider.setCustomParameters({ prompt: "select_account" });
   const credential = await signInWithPopup(auth, provider);
   const response = await fetch("/api/admin/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: await credential.user.getIdToken() }) });
   const result = await response.json();
   if (!response.ok) throw new Error(result.error);
   router.replace("/hub"); router.refresh();
  } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to sign in. Please try again."); }
  finally { await signOut(auth).catch(() => {}); setBusy(false); }
 }
 return <div className="min-h-screen flex flex-col bg-paper-50 text-navy-900">
  <SiteHeader action={<Link href="/" className="outline-action">Back to home</Link>} />
  <main className="flex flex-1 items-center justify-center px-5 py-14"><section className="surface-panel w-full max-w-md p-6 sm:p-8">
   <h1 className="font-display text-3xl">Staff sign in</h1>
   <p className="mt-3 text-sm text-slate-600">Use the Google account approved by the super admin to manage MARTA and NILA bookings.</p>
   <button type="button" disabled={busy} onClick={login} className="workspace-action mt-6 w-full">{busy ? "Signing in..." : "Sign in with Google"}</button>
   {error && <p role="alert" className="mt-4 text-sm text-error-600">{error}</p>}
   <p className="mt-5 text-xs text-slate-600">Stay signed in on this browser for up to 30 days. Sign out on shared devices. New staff must have their email approved first.</p>
  </section></main><SiteFooter />
 </div>;
}
