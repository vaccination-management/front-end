"use server";

import type {
  DangKyTiemResponse,
  LichTiemChungRequest,
  LichTiemChungResponse,
} from "@/lib/types";
import { apiCall, type ApiResult } from "./server";

export interface CompleteRegistrationRequest {
  maLoKho: number | null;
  lieuLuong: string | null;
  phanUngSauTiem: string | null;
  thoiGianTiemTiepTheo: string | null;
}

export interface StaffRegistrationRequest {
  maNguoiDung: number;
  maVacXin: number;
  maLichTiem: number | null;
  soLuong: number;
}

type Registration = Pick<DangKyTiemResponse, "maDangKy">;

export async function saveScheduleAction(
  request: LichTiemChungRequest,
  existing: Pick<LichTiemChungResponse, "maLichTiem"> | null,
): Promise<ApiResult<LichTiemChungResponse>> {
  return existing
    ? apiCall<LichTiemChungResponse>("PUT", `/vaccination-schedules/${existing.maLichTiem}`, { body: request })
    : apiCall<LichTiemChungResponse>("POST", "/vaccination-schedules", { body: request });
}

export async function deleteScheduleAction(schedule: Pick<LichTiemChungResponse, "maLichTiem">): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/vaccination-schedules/${schedule.maLichTiem}`);
}

export async function createRegistrationAction(request: StaffRegistrationRequest): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("POST", "/registrations", { body: request });
}

export async function confirmRegistrationAction(reg: Registration): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("PATCH", `/registrations/${reg.maDangKy}/confirm`);
}

export async function cancelRegistrationAction(reg: Registration): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("PATCH", `/registrations/${reg.maDangKy}/cancel`);
}

export async function markNoShowAction(reg: Registration): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("PATCH", `/registrations/${reg.maDangKy}/no-show`);
}

export async function rescheduleRegistrationAction(
  reg: Registration,
  request: { maLichTiem: number },
): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("PATCH", `/registrations/${reg.maDangKy}/reschedule`, { body: request });
}

export async function completeRegistrationAction(
  reg: Registration,
  request: CompleteRegistrationRequest,
): Promise<ApiResult<DangKyTiemResponse>> {
  return apiCall<DangKyTiemResponse>("PATCH", `/registrations/${reg.maDangKy}/complete`, { body: request });
}
