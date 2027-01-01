import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getStaffSession, STAFF_SESSION_COOKIE } from "@/lib/staff-session";
import AdminWorkspace from "./workspace";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const session = await getStaffSession(cookieStore.get(STAFF_SESSION_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  return <AdminWorkspace isOwner={session.role === "owner"} />;
}
