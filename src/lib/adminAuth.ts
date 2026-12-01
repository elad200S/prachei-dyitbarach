import { cookies } from "next/headers";
import { getAdminUserByEmail } from "@/lib/db";
import { readSessionToken, SESSION_COOKIE, type AdminRole, type AdminSession } from "@/lib/adminSession";

// API routes under /api/admin/* aren't covered by the /admin/:path* page
// proxy, so anything that reads or writes data needs its own check.
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const session = await readSessionToken(store.get(SESSION_COOKIE)?.value, process.env.ADMIN_SESSION_SECRET);
  if (!session) return null;
  if (session.email === "legacy" || session.email === "crm") return session;

  // A removed or demoted user loses access immediately, not when the token expires.
  const user = await getAdminUserByEmail(session.email);
  if (!user) return null;
  return { email: user.email, role: user.role };
}

export async function isAdminRequest(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

export async function hasRole(role: AdminRole): Promise<boolean> {
  const session = await getAdminSession();
  if (!session) return false;
  return role === "owner" ? true : session.role === "admin";
}
