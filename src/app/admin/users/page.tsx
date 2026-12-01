import Link from "next/link";
import { listAdminUsers } from "@/lib/db";
import { getAdminSession } from "@/lib/adminAuth";
import LogoutButton from "../LogoutButton";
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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-ink">משתמשים והרשאות</h1>
          <Link href="/admin" className="text-sm text-ink/60 hover:text-ink">
            ← ניהול הזמנות
          </Link>
        </div>
        <LogoutButton />
      </div>

      {dbError ? (
        <p className="text-sm text-red-600">לא הצלחתי להתחבר למסד הנתונים.</p>
      ) : (
        <UserManager users={users} currentEmail={session?.email ?? ""} />
      )}
    </div>
  );
}
