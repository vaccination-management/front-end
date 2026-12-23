import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIES } from "@/lib/auth/tokens";

export function GET(request: NextRequest) {
  const target = new URL("/login", request.url);
  if (request.nextUrl.searchParams.get("reason") === "expired") target.searchParams.set("reason", "expired");
  const response = NextResponse.redirect(target);
  for (const name of AUTH_COOKIES) response.cookies.delete(name);
  return response;
}
