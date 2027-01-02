"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ClipboardList, Calendar, Settings, Users } from "lucide-react";
export function StaffNavigation({ mobile = false }: { mobile?: boolean }) {
 const pathname = usePathname();
 const search = useSearchParams();
 const selected = pathname === "/admin/accounts" ? "/admin/accounts" : pathname === "/admin" ? (search.get("view") === "schedule" ? "/admin?view=schedule" : search.get("view") === "settings" ? "/admin?view=settings" : "/admin") : "";
 const [role, setRole] = useState<string | null>(null);
 useEffect(() => {
  let active = true;
  const refresh = () => fetch("/api/admin/auth/session", { cache: "no-store" }).then(r => r.ok ? r.json() : { role: null }).then(data => { if (active) setRole(data.role); }).catch(() => { if (active) setRole(null); });
  refresh(); window.addEventListener("focus", refresh);
  return () => { active = false; window.removeEventListener("focus", refresh); };
 }, []);
 if (!role) return null;
 const links = [
  { href: "/admin", label: "Booking requests", icon: ClipboardList },
  { href: "/admin?view=schedule", label: "Manage schedule", icon: Calendar },
  ...(role === "owner" ? [{ href: "/admin?view=settings", label: "Venue settings", icon: Settings }] : []),
  { href: "/admin/accounts", label: role === "owner" ? "Staff accounts" : "My staff account", icon: Users },
 ];
 return <nav aria-label="Staff tools" className={mobile ? "border-t border-concrete-200 px-4 py-2 lg:hidden" : "mt-5 border-t border-concrete-200 pt-4"}>
  <p className="mb-2 text-xs font-medium text-slate-600">{role === "owner" ? "Super admin" : "Staff tools"}</p>
  <div className={mobile ? "grid grid-cols-2 gap-1" : "flex flex-col gap-1"}>{links.map(({ href, label, icon: Icon }) => {
   const active = selected === href;
   return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`text-action relative min-h-11 w-full justify-start rounded-md border px-3 py-2.5 text-left text-[13px] font-medium ${active ? "border-blue-700/25 bg-blue-700/10 text-blue-700" : "border-transparent text-slate-600"}`}>
    <Icon className="size-4 shrink-0 stroke-[1.75]" aria-hidden="true" /><span>{label}</span>
   </Link>;
  })}</div>
 </nav>;
}
