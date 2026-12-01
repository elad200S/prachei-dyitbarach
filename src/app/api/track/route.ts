import { NextResponse } from "next/server";
import { recordPageView } from "@/lib/db";

const BOT_PATTERN = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor/i;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { path, referrer, visitor } = body ?? {};

  if (typeof path !== "string" || !path.startsWith("/") || path.length > 300) {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }
  if (typeof visitor !== "string" || visitor.length < 8 || visitor.length > 64) {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }
  // The admin panel and API are not site traffic.
  if (path.startsWith("/admin") || path.startsWith("/api")) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const userAgent = request.headers.get("user-agent") ?? "";
  if (BOT_PATTERN.test(userAgent)) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const requestHost = request.headers.get("host");
  let referrerHost: string | null = null;
  if (typeof referrer === "string" && referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, "");
      // Navigation within the site is not a traffic source.
      if (host && !requestHost?.includes(host)) referrerHost = host;
    } catch {
      referrerHost = null;
    }
  }

  const device = /mobile|android|iphone|ipad/i.test(userAgent) ? "mobile" : "desktop";

  try {
    await recordPageView({ path, referrerHost, device, visitorId: visitor });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to record page view", error);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
