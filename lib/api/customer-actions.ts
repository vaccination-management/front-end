"use server";

import { cookies } from "next/headers";
import { getCurrentAccount } from "@/lib/auth/session";
import { authCookieWrites, callAuth, REMEMBER_COOKIE } from "@/lib/auth/tokens";
import type { ThacMacTuVanResponse } from "@/lib/consultations";
import type { PhanHoiCapCaoResponse, PhanHoiSauTiemResponse } from "@/lib/feedback";
import type {
  AuthResponse,
  ChangePasswordRequest,
  DangKyTiemResponse,
  MessageResponse,
  NguoiDungRequest,
  NguoiDungResponse,
  ThacMacTuVanRequest,
} from "@/lib/types";
import { apiCall, type ApiResult } from "./server";

export interface MyRegistrationRequest {
  maVacXin: number;
  maLichTiem: number | null;
  soLuong: number;
}

export interface MyReactionRequest {
  maChiTiet: number | null;
  maVacXin: number | null;
  thoiGianTiem: string | null;
  diaDiemTiem: string | null;
  nhanVienPhuTrach: string | null;
  ketQuaTrieuChung: string;
}

export interface MyDirectorFeedbackRequest {
  maLoaiPhanHoi: number;
  noiDung: string;
}

export async function updateMyProfileAction(request: NguoiDungRequest): Promise<ApiResult<NguoiDungResponse>> {
  return apiCall<NguoiDungResponse>("PUT", "/users/me", { body: request });
}

export async function changePasswordAction(request: ChangePasswordRequest): Promise<ApiResult<MessageResponse>> {
  const account = await getCurrentAccount();
  const result = await apiCall<MessageResponse>("PUT", "/auth/change-password", { body: request });
  if (!result.ok || !account) return result;
  const relogin = await callAuth<AuthResponse>("/auth/login", {
    tenDangNhap: account.tenDangNhap,
    matKhau: request.matKhauMoi,
  });
  if (relogin.ok) {
    const store = await cookies();
    const remember = store.get(REMEMBER_COOKIE)?.value === "1";
    for (const write of authCookieWrites(relogin.data, remember)) store.set(write.name, write.value, write.options);
  }
  return result;
}

export async function createMyRegistrationAction(request: MyRegistrationRequest): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("POST", "/registrations", { body: { ...request, maNguoiDung: null } });
}

export async function cancelMyRegistrationAction(maDangKy: number): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("PATCH", `/registrations/${maDangKy}/cancel`);
}

export async function rescheduleMyRegistrationAction(
  maDangKy: number,
  maLichTiem: number,
): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("PATCH", `/registrations/${maDangKy}/reschedule`, { body: { maLichTiem } });
}

export async function submitReactionAction(request: MyReactionRequest): Promise<ApiResult<PhanHoiSauTiemResponse>> {
  return apiCall<PhanHoiSauTiemResponse>("POST", "/post-vaccination-feedbacks", { body: request });
}

export async function submitDirectorFeedbackAction(
  request: MyDirectorFeedbackRequest,
): Promise<ApiResult<PhanHoiCapCaoResponse>> {
  return apiCall<PhanHoiCapCaoResponse>("POST", "/feedbacks", { body: request });
}

export async function askQuestionAction(
  request: Omit<ThacMacTuVanRequest, "email"> & { email: string | null },
): Promise<ApiResult<ThacMacTuVanResponse>> {
  return apiCall<ThacMacTuVanResponse>("POST", "/consultations", { body: request });
}
