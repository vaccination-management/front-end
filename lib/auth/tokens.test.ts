import { afterEach, describe, expect, it, vi } from "vitest";
import type { AuthResponse } from "@/lib/types";
import { authCookieWrites, isFresh, readAccessClaims } from "./tokens";

const base64Url = (text: string) =>
  Buffer.from(text, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const tokenWith = (claims: object) => `${base64Url('{"alg":"HS256"}')}.${base64Url(JSON.stringify(claims))}.signature`;

describe("readAccessClaims", () => {
  it("decodes the payload, including non-ASCII text", () => {
    const claims = readAccessClaims(tokenWith({ sub: "nguyễn.văn", uid: 7, roles: ["NV_KHO"], exp: 2_000_000_000 }));
    expect(claims).toEqual({ sub: "nguyễn.văn", uid: 7, roles: ["NV_KHO"], exp: 2_000_000_000 });
  });

  it("returns null for missing, malformed or incomplete tokens", () => {
    expect(readAccessClaims(undefined)).toBeNull();
    expect(readAccessClaims("not-a-jwt")).toBeNull();
    expect(readAccessClaims("a.%%%.c")).toBeNull();
    expect(readAccessClaims(tokenWith({ sub: "x", roles: ["ADMIN"] }))).toBeNull();
    expect(readAccessClaims(tokenWith({ sub: "x", exp: 1 }))).toBeNull();
  });
});

describe("isFresh", () => {
  afterEach(() => vi.useRealTimers());

  it("treats a token as stale within the clock-skew margin", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000 * 1000);
    const claims = { sub: "a", uid: 1, roles: ["ADMIN" as const], exp: 1_000_000 + 60 };
    expect(isFresh(claims)).toBe(true);
    expect(isFresh(claims, 60)).toBe(false);
    expect(isFresh(null)).toBe(false);
  });
});

describe("authCookieWrites", () => {
  const auth = {
    accessToken: "at",
    refreshToken: "rt",
    accessTokenExpiresIn: 900,
    refreshTokenExpiresIn: 604800,
  } as AuthResponse;

  it("writes httpOnly session cookies when the user does not ask to be remembered", () => {
    const writes = authCookieWrites(auth, false);
    expect(writes.map((w) => [w.name, w.value])).toEqual([
      ["vm_at", "at"],
      ["vm_rt", "rt"],
      ["vm_remember", "0"],
    ]);
    for (const w of writes) {
      expect(w.options.httpOnly).toBe(true);
      expect(w.options.maxAge).toBeUndefined();
    }
  });

  it("persists each cookie for its token lifetime when remembered", () => {
    const [access, refresh, remember] = authCookieWrites(auth, true);
    expect(access.options.maxAge).toBe(900);
    expect(refresh.options.maxAge).toBe(604800);
    expect(remember).toMatchObject({ value: "1", options: { maxAge: 604800 } });
  });
});
