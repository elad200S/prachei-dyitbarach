import { NextResponse, type NextRequest } from "next/server";

// The old on-site admin is closed. The site is managed from the CRM panel instead.
export async function proxy(request: NextRequest) {
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/admin/:path*"],
};
