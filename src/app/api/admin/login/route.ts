import { NextResponse } from "next/server";

// The old on-site admin sign-in is closed (this also removes the shared ADMIN_PASSWORD).
export async function POST() {
  return NextResponse.json({ error: "הכניסה נסגרה. הניהול מתבצע מה-CRM" }, { status: 410 });
}
