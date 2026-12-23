import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { TaiKhoanChiTietResponse } from "@/lib/types";
import { CUSTOMER_ROLE } from "./routes";
import { ACCESS_COOKIE, API_URL, UNREACHABLE_MESSAGE } from "./tokens";

type SessionState =
  | { status: "signedIn"; account: TaiKhoanChiTietResponse }
  | { status: "signedOut" }
  | { status: "expired" }
  | { status: "unreachable" };

export const getSession = cache(async (): Promise<SessionState> => {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return { status: "signedOut" };
  let response: Response;
  try {
    response = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    return { status: "unreachable" };
  }
  if (response.status === 401 || response.status === 403) return { status: "expired" };
  if (!response.ok) return { status: "unreachable" };
  return { status: "signedIn", account: (await response.json()) as TaiKhoanChiTietResponse };
});

export async function getCurrentAccount(): Promise<TaiKhoanChiTietResponse | null> {
  const session = await getSession();
  return session.status === "signedIn" ? session.account : null;
}

async function requireAccount(): Promise<TaiKhoanChiTietResponse> {
  const session = await getSession();
  if (session.status === "signedIn") return session.account;
  if (session.status === "unreachable") throw new Error(UNREACHABLE_MESSAGE);
  redirect(session.status === "expired" ? "/auth/signout?reason=expired" : "/auth/signout");
}

export async function requireStaff(): Promise<TaiKhoanChiTietResponse> {
  const account = await requireAccount();
  if (account.tenVaiTro === CUSTOMER_ROLE) redirect("/profile");
  return account;
}

export async function requireCustomer(): Promise<TaiKhoanChiTietResponse> {
  const account = await requireAccount();
  if (account.tenVaiTro !== CUSTOMER_ROLE) redirect("/dashboard");
  return account;
}
