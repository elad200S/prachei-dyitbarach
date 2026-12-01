import { NextResponse } from "next/server";
import { saveSiteSettings } from "@/lib/db";
import { isAdminRequest } from "@/lib/adminAuth";

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : undefined);

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "לא מורשה" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const logoUrl = clip(body?.logo_url, 500);
  if (logoUrl && !/^(https?:\/\/|\/)/.test(logoUrl)) {
    return NextResponse.json({ error: "כתובת הלוגו חייבת להתחיל ב-https:// או ב-/" }, { status: 400 });
  }

  try {
    await saveSiteSettings({
      business_name: clip(body?.business_name, 120),
      logo_url: logoUrl,
      contact_phone: clip(body?.contact_phone, 30),
      contact_email: clip(body?.contact_email, 150),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to save settings", error);
    return NextResponse.json({ error: "שגיאה בשמירה" }, { status: 500 });
  }
}
