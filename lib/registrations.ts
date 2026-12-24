import type { DangKyTiemResponse, TrangThaiDangKy } from "./types";

export const ACTIVE_STATUSES: TrangThaiDangKy[] = ["CHO_XAC_NHAN", "DA_XAC_NHAN"];

export function isActive(registration: DangKyTiemResponse) {
  return ACTIVE_STATUSES.includes(registration.trangThai);
}
