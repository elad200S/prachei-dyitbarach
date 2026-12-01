import { NextResponse } from "next/server";
import { deleteAdminUser, listAdminUsers } from "@/lib/db";
import { getAdminSession } from "@/lib/adminAuth";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "לא מורשה" }, { status: 401 });
  }

  const id = Number((await params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "מזהה לא תקין" }, { status: 400 });
  }

  const users = await listAdminUsers();
  const target = users.find((u) => u.id === id);
  if (!target) return NextResponse.json({ error: "משתמש לא נמצא" }, { status: 404 });
  if (target.email === session.email) {
    return NextResponse.json({ error: "אי אפשר למחוק את המשתמש שלך" }, { status: 400 });
  }

  await deleteAdminUser(id);
  return NextResponse.json({ ok: true });
}
