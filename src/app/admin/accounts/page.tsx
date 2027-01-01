import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getStaffSession, STAFF_SESSION_COOKIE } from "@/lib/staff-session";
import Accounts from "./workspace";
export default async function AccountsPage() {
 if (!await getStaffSession((await cookies()).get(STAFF_SESSION_COOKIE)?.value)) redirect("/admin/login");
 return <Accounts />;
}
