import { NextResponse } from "next/server";
import { createAdminUser } from "@/lib/db";
import { hasRole } from "@/lib/adminAuth";
import { hashPassword } from "@/lib/adminPassword";

export async function POST(request: Request) {
  if (!(await hasRole("admin"))) {
    return NextResponse.json({ error: "לא מורשה" }, { status: 401 });
  }

  const { email, password, role } = await request.json().catch(() => ({}));
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return NextResponse.json({ error: "אימייל לא תקין" }, { status: 400 });
  }
  if (typeof password !== "string" || password.length < 8) {
    return NextResponse.json({ error: "הסיסמה חייבת להכיל לפחות 8 תווים" }, { status: 400 });
  }
  if (role !== "admin" && role !== "owner") {
    return NextResponse.json({ error: "תפקיד לא תקין" }, { status: 400 });
  }

  try {
    await createAdminUser(email, hashPassword(password), role);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to create admin user", error);
    const message = String(error).includes("duplicate key") ? "משתמש עם האימייל הזה כבר קיים" : "שגיאה ביצירת המשתמש";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
