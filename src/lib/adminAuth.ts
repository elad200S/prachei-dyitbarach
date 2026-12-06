import type { AdminRole, AdminSession } from "@/lib/adminSession";

// API routes under /api/admin/* aren't covered by the /admin/:path* page
// proxy, so anything that reads or writes data needs its own check.
export async function getAdminSession(): Promise<AdminSession | null> {
  // The old on-site admin is closed: no session is accepted, including ones issued before
  // it was closed. All management goes through the CRM panel (signed CRM commands).
  return null;
}

export async function isAdminRequest(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

export async function hasRole(role: AdminRole): Promise<boolean> {
  const session = await getAdminSession();
  if (!session) return false;
  return role === "owner" ? true : session.role === "admin";
}
