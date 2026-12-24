import { NextResponse } from "next/server";
import { createLead } from "@/lib/db";
import { sendLeadNotificationEmail } from "@/lib/leadEmail";

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Public endpoint: receives contact-form messages from the site.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  // Hidden "website" field: real visitors never fill it, bots usually do.
  if (clip(body?.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const name = clip(body?.name, 100);
  const phone = clip(body?.phone, 30);
  const email = clip(body?.email, 150);
  const message = clip(body?.message, 2000);
  const sourcePath = clip(body?.path, 300) || null;
  const campaign = clip(body?.campaign, 120) || null;
  const utmSource = clip(body?.utm_source, 120) || null;
  const utmMedium = clip(body?.utm_medium, 120) || null;
  const utmContent = clip(body?.utm_content, 120) || null;
  const utmTerm = clip(body?.utm_term, 120) || null;
  const landingPage = clip(body?.landing_page, 300) || null;

  if (!name || (!phone && !email)) {
    return NextResponse.json({ error: "נא למלא שם וטלפון או אימייל" }, { status: 400 });
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "אימייל לא תקין" }, { status: 400 });
  }

  try {
    const accepted = await createLead({ name, phone, email, message, sourcePath, campaign, utmSource, utmMedium, utmContent, utmTerm, landingPage });
    if (!accepted) {
      return NextResponse.json({ error: "נשלחו הרבה פניות ברצף, נסו שוב בעוד כמה דקות" }, { status: 429 });
    }
    await sendLeadNotificationEmail({ name, phone, email, message, sourcePath, campaign, utmSource, utmMedium, utmContent, utmTerm, landingPage });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to save lead", error);
    return NextResponse.json({ error: "שגיאה בשליחה" }, { status: 500 });
  }
}
