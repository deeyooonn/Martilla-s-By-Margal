"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export function StaffNavigation({ mobile = false }: { mobile?: boolean }) {
 const [role, setRole] = useState<string | null>(null);
 useEffect(() => {
  let active = true;
  const refresh = () => fetch("/api/admin/auth/session", { cache: "no-store" }).then(r => r.ok ? r.json() : { role: null }).then(data => { if (active) setRole(data.role); }).catch(() => { if (active) setRole(null); });
  refresh(); window.addEventListener("focus", refresh);
  return () => { active = false; window.removeEventListener("focus", refresh); };
 }, []);
 if (!role) return null;
 const links = [["/admin", "Booking requests"], ["/admin?view=schedule", "Manage schedule"], ...(role === "owner" ? [["/admin?view=settings", "Venue settings"], ["/admin/accounts", "Staff accounts"]] : [["/admin/accounts", "My staff account"]])];
 return <nav aria-label="Staff tools" className={mobile ? "border-t border-concrete-200 px-4 py-2 lg:hidden" : "mt-5 border-t border-concrete-200 pt-4"}>
  <p className="mb-2 text-xs font-semibold text-slate-600">{role === "owner" ? "Super admin" : "Staff tools"}</p>
  <div className={mobile ? "flex flex-wrap gap-x-4" : "flex flex-col"}>{links.map(([href, label]) => <Link key={href} href={href} className="text-action min-h-11 justify-start text-sm">{label}</Link>)}</div>
 </nav>;
}
