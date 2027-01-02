import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getStaffSession, STAFF_SESSION_COOKIE } from "@/lib/staff-session";
import AdminWorkspace from "./workspace";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const cookieStore = await cookies();
  const session = await getStaffSession(cookieStore.get(STAFF_SESSION_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  const { view } = await searchParams;
  const tab = view === "schedule" ? "schedule" : view === "settings" && session.role === "owner" ? "settings" : "verifications";
  return <AdminWorkspace key={tab} initialTab={tab} isOwner={session.role === "owner"} />;
}
