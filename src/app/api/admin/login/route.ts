import { NextResponse } from "next/server";
import { getAdminUserByEmail } from "@/lib/db";
import { verifyPassword } from "@/lib/adminPassword";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/adminSession";

export async function POST(request: Request) {
  const { email, password } = await request.json().catch(() => ({}));

  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;

  if (!sessionSecret) {
    return NextResponse.json({ error: "הפאנל עדיין לא הוגדר בשרת" }, { status: 500 });
  }
  if (typeof password !== "string" || !password) {
    return NextResponse.json({ error: "סיסמה שגויה" }, { status: 401 });
  }

  let token: string | null = null;

  if (typeof email === "string" && email.trim()) {
    // Personal login.
    try {
      const user = await getAdminUserByEmail(email);
      if (user && verifyPassword(password, user.password_hash)) {
        token = await createSessionToken({ email: user.email, role: user.role }, sessionSecret);
      }
    } catch (error) {
      console.error("Admin login lookup failed", error);
      return NextResponse.json({ error: "שגיאה בהתחברות" }, { status: 500 });
    }
    if (!token) {
      return NextResponse.json({ error: "אימייל או סיסמה שגויים" }, { status: 401 });
    }
  } else {
    // Legacy shared password (full access), kept as a fallback.
    if (!adminPassword || password !== adminPassword) {
      return NextResponse.json({ error: "סיסמה שגויה" }, { status: 401 });
    }
    token = sessionSecret;
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}
