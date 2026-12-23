import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIES, callAuth, REFRESH_COOKIE } from "@/lib/auth/tokens";

function signOut(request: NextRequest, status: 303 | 307) {
  const target = new URL("/login", request.url);
  if (request.nextUrl.searchParams.get("reason") === "expired") target.searchParams.set("reason", "expired");
  const response = NextResponse.redirect(target, status);
  for (const name of AUTH_COOKIES) response.cookies.delete(name);
  return response;
}

export function GET(request: NextRequest) {
  return signOut(request, 307);
}

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (refreshToken) await callAuth<null>("/auth/logout", { refreshToken });
  return signOut(request, 303);
}
