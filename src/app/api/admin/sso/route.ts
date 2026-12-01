import { NextResponse } from "next/server";
import { createSessionToken, verifySsoToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/adminSession";

// Staff sign-in from the CRM: the CRM proves who is clicking, then sends the browser
// here with a ~60s token signed with this site's CRM key (CRM_SITE_KEY).
export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;
  const valid = sessionSecret && (await verifySsoToken(url.searchParams.get("token"), process.env.CRM_SITE_KEY));
  if (!valid || !sessionSecret) {
    return NextResponse.redirect(new URL("/admin/login", url.origin));
  }

  const response = NextResponse.redirect(new URL("/admin", url.origin));
  response.cookies.set(SESSION_COOKIE, await createSessionToken({ email: "crm", role: "admin" }, sessionSecret), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}
