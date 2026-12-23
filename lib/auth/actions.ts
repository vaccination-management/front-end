"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AuthResponse, LoginRequest, RegisterRequest, TaiKhoanResponse } from "@/lib/types";
import { destinationAfterLogin } from "./routes";
import { authCookieWrites, callAuth, type AuthCallResult } from "./tokens";

export interface LoginFailure {
  message: string;
  fieldErrors?: Partial<Record<keyof LoginRequest, string>>;
}

export async function loginAction(
  request: LoginRequest,
  remember: boolean,
  next: string | null,
): Promise<LoginFailure> {
  const result = await callAuth<AuthResponse>("/auth/login", {
    tenDangNhap: request.tenDangNhap.trim(),
    matKhau: request.matKhau,
  });
  if (!result.ok) return { message: result.message, fieldErrors: result.errors };
  const store = await cookies();
  for (const write of authCookieWrites(result.data, remember)) store.set(write.name, write.value, write.options);
  redirect(destinationAfterLogin(result.data.taiKhoan.tenVaiTro, next));
}

export async function registerAction(request: RegisterRequest): Promise<AuthCallResult<TaiKhoanResponse>> {
  return callAuth<TaiKhoanResponse>("/auth/register", request);
}
