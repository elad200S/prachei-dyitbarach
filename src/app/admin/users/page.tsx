import { listAdminUsers } from "@/lib/db";
import { getAdminSession } from "@/lib/adminAuth";
import AdminNav from "../AdminNav";
import UserManager from "./UserManager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getAdminSession();
  let users: Awaited<ReturnType<typeof listAdminUsers>> = [];
  let dbError = false;

  try {
    users = await listAdminUsers();
  } catch {
    dbError = true;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
      <AdminNav active="users" />

      {dbError ? (
        <p className="text-sm text-red-600">לא הצלחתי להתחבר למסד הנתונים.</p>
      ) : (
        <UserManager users={users} currentEmail={session?.email ?? ""} />
      )}
    </div>
  );
}
