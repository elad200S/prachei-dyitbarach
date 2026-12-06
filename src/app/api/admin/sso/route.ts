import { NextResponse } from "next/server";

// The old on-site admin is closed, so there is nothing to sign in to.
export async function GET(request: Request) {
  return NextResponse.redirect(new URL("/", new URL(request.url).origin));
}
