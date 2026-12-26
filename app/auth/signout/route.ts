import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIES, callAuth, REFRESH_COOKIE } from "@/lib/auth/tokens";

function signOut(request: NextRequest, status: 303 | 307) {
  // Relative Location: behind a reverse proxy, request.url in a route handler carries the server's own
  // address (e.g. 0.0.0.0:3000), not the public domain, so the browser resolves the path itself.
  const expired = request.nextUrl.searchParams.get("reason") === "expired";
  const response = new NextResponse(null, { status, headers: { Location: expired ? "/login?reason=expired" : "/login" } });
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
