import type { AuthResponse, VaiTro } from "@/lib/types";

export const API_URL = (process.env.API_URL ?? "http://localhost:8080/api/v1").replace(/\/+$/, "");

export const ACCESS_COOKIE = "vm_at";
export const REFRESH_COOKIE = "vm_rt";
export const REMEMBER_COOKIE = "vm_remember";

export const UNREACHABLE_MESSAGE = "Không kết nối được máy chủ. Vui lòng thử lại sau.";

export interface AccessClaims {
  sub: string;
  uid: number;
  roles: VaiTro[];
  exp: number;
}

export function readAccessClaims(token: string | undefined): AccessClaims | null {
  if (!token) return null;
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(payload.length / 4) * 4, "="));
    const claims = JSON.parse(new TextDecoder().decode(Uint8Array.from(json, (c) => c.charCodeAt(0))));
    if (typeof claims.exp !== "number" || !Array.isArray(claims.roles)) return null;
    return claims as AccessClaims;
  } catch {
    return null;
  }
}

export function isFresh(claims: AccessClaims | null, skewSeconds = 30): claims is AccessClaims {
  return !!claims && claims.exp - skewSeconds > Date.now() / 1000;
}

export interface CookieWrite {
  name: string;
  value: string;
  options: { httpOnly: boolean; secure: boolean; sameSite: "lax"; path: string; maxAge?: number };
}

const baseOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
});

export function authCookieWrites(auth: AuthResponse, remember: boolean): CookieWrite[] {
  const persist = (seconds: number) => (remember ? { maxAge: seconds } : {});
  return [
    { name: ACCESS_COOKIE, value: auth.accessToken, options: { ...baseOptions(), ...persist(auth.accessTokenExpiresIn) } },
    { name: REFRESH_COOKIE, value: auth.refreshToken, options: { ...baseOptions(), ...persist(auth.refreshTokenExpiresIn) } },
    { name: REMEMBER_COOKIE, value: remember ? "1" : "0", options: { ...baseOptions(), ...persist(auth.refreshTokenExpiresIn) } },
  ];
}

export const AUTH_COOKIES = [ACCESS_COOKIE, REFRESH_COOKIE, REMEMBER_COOKIE];

export type AuthCallResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string; errors?: Record<string, string> };

export async function callAuth<T>(path: string, body: unknown): Promise<AuthCallResult<T>> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { ok: false, status: 0, message: UNREACHABLE_MESSAGE };
  }
  if (response.ok) {
    const text = await response.text();
    return { ok: true, data: (text ? JSON.parse(text) : null) as T };
  }
  const error = await response.json().catch(() => null);
  return {
    ok: false,
    status: response.status,
    message: typeof error?.message === "string" ? error.message : `Máy chủ trả về lỗi ${response.status}`,
    errors: error?.errors ?? undefined,
  };
}

const REFRESH_REUSE_MS = 10_000;
const refreshes = new Map<string, { at: number; result: Promise<AuthCallResult<AuthResponse>> }>();

export function refreshSession(refreshToken: string): Promise<AuthCallResult<AuthResponse>> {
  const now = Date.now();
  for (const [token, entry] of refreshes) if (now - entry.at > REFRESH_REUSE_MS) refreshes.delete(token);
  const existing = refreshes.get(refreshToken);
  if (existing) return existing.result;
  const result = callAuth<AuthResponse>("/auth/refresh-token", { refreshToken });
  refreshes.set(refreshToken, { at: now, result });
  return result;
}
