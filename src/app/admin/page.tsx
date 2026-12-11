import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasStaffSession, STAFF_SESSION_COOKIE } from "@/lib/staff-session";
import AdminWorkspace from "./workspace";

export default async function AdminPage() {
  const cookieStore = await cookies();
  if (!hasStaffSession(cookieStore.get(STAFF_SESSION_COOKIE)?.value)) redirect("/admin/login");
  return <AdminWorkspace />;
}
