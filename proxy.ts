import { NextResponse, type NextRequest } from "next/server";
import { canOpen, homeFor, isCustomerPath, isGuestOnlyPath, isStaffPath, loginPath } from "@/lib/auth/routes";
import {
  ACCESS_COOKIE,
  AUTH_COOKIES,
  authCookieWrites,
  isFresh,
  readAccessClaims,
  REFRESH_COOKIE,
  REMEMBER_COOKIE,
  refreshSession,
  type CookieWrite,
} from "@/lib/auth/tokens";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  let claims = readAccessClaims(request.cookies.get(ACCESS_COOKIE)?.value);
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  let writes: CookieWrite[] = [];
  let clear = false;

  if (!isFresh(claims) && refreshToken) {
    const result = await refreshSession(refreshToken);
    if (result.ok) {
      writes = authCookieWrites(result.data, request.cookies.get(REMEMBER_COOKIE)?.value === "1");
      claims = readAccessClaims(result.data.accessToken);
    } else if (result.status === 401 || result.status === 403) {
      clear = true;
      claims = null;
    }
  }
  if (!isFresh(claims, 0)) claims = null;
  if (!claims && !refreshToken && request.cookies.has(ACCESS_COOKIE)) clear = true;

  const role = claims?.roles[0] ?? null;
  let redirectTo: string | null = null;
  if (isStaffPath(pathname) || isCustomerPath(pathname)) {
    if (!role) redirectTo = loginPath(pathname + search, clear ? "expired" : undefined);
    else if (!canOpen(role, pathname)) redirectTo = homeFor(role);
  } else if (isGuestOnlyPath(pathname) && role) {
    redirectTo = homeFor(role);
  }

  for (const write of writes) request.cookies.set(write.name, write.value);
  if (clear) for (const name of AUTH_COOKIES) request.cookies.delete(name);

  const response = redirectTo
    ? NextResponse.redirect(new URL(redirectTo, request.url))
    : NextResponse.next({ request: { headers: request.headers } });
  for (const write of writes) response.cookies.set(write.name, write.value, write.options);
  if (clear) for (const name of AUTH_COOKIES) response.cookies.delete(name);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|auth/signout|.*\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
