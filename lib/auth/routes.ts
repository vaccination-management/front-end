import { navGroups } from "@/components/dashboard/nav-items";
import type { VaiTro } from "@/lib/types";

export const CUSTOMER_ROLE: VaiTro = "NGUOI_DUNG";

const CUSTOMER_PREFIXES = [
  "/profile",
  "/my-registrations",
  "/my-reactions",
  "/my-feedback",
  "/my-questions",
  "/my-transactions",
  "/my-reminders",
];
const GUEST_ONLY_PREFIXES = ["/login", "/register", "/forgot-password"];

const staffItems = navGroups.flatMap((g) => g.items).sort((a, b) => b.href.length - a.href.length);
const STAFF_PREFIXES = staffItems.map((item) => item.href);

const matches = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

export const isStaffPath = (pathname: string) => STAFF_PREFIXES.some((p) => matches(pathname, p));
export const isCustomerPath = (pathname: string) => CUSTOMER_PREFIXES.some((p) => matches(pathname, p));
export const isGuestOnlyPath = (pathname: string) => GUEST_ONLY_PREFIXES.some((p) => matches(pathname, p));

export function staffRolesFor(pathname: string): VaiTro[] | null {
  if (matches(pathname, "/dashboard/profile")) return null;
  return staffItems.find((item) => matches(pathname, item.href))?.roles ?? null;
}

export function homeFor(role: VaiTro) {
  return role === CUSTOMER_ROLE ? "/profile" : "/dashboard";
}

export function canOpen(role: VaiTro, pathname: string) {
  if (isCustomerPath(pathname)) return role === CUSTOMER_ROLE;
  if (isStaffPath(pathname)) {
    if (role === CUSTOMER_ROLE) return false;
    const roles = staffRolesFor(pathname);
    return !roles || roles.includes(role);
  }
  return !isGuestOnlyPath(pathname);
}

export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

export function destinationAfterLogin(role: VaiTro, next: string | null | undefined) {
  const target = safeNextPath(next);
  if (!target) return homeFor(role);
  const pathname = target.split(/[?#]/)[0];
  return canOpen(role, pathname) ? target : homeFor(role);
}

export function loginPath(pathnameWithSearch: string, reason?: "expired") {
  const params = new URLSearchParams();
  if (pathnameWithSearch && pathnameWithSearch !== "/") params.set("next", pathnameWithSearch);
  if (reason) params.set("reason", reason);
  const query = params.toString();
  return query ? `/login?${query}` : "/login";
}
