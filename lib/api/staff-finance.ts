import { connection } from "next/server";
import type { GiaoDichKhachHangResponse, KhachHangThuTienResponse } from "@/lib/customer-transactions";
import type { DangKyTiemResponse, ThongKeTongQuanResponse } from "@/lib/types";
import type { ThongKeTiemChungResponse } from "@/lib/statistics";
import { apiCall, apiGet, apiGetAll, apiGetOrNull, type ApiResult } from "./server";

export { getPublicEpidemics, getPublicVaccines as getVaccines, getUpcomingSchedules } from "./public";

const isId = (id: string) => /^\d+$/.test(id);

export const getCustomerTransaction = (id: string) =>
  isId(id) ? apiGetOrNull<GiaoDichKhachHangResponse>(`/customer-transactions/${id}`) : Promise.resolve(null);

// Not /users: that list is closed to finance staff, who only need to pick the payer.
export const getPayingCustomers = () =>
  apiGet<KhachHangThuTienResponse[]>("/customer-transactions/lookups/customers");

export type StatisticsKind = "revenue" | "vaccinations" | "inventory";

export function getStatistics<T>(kind: StatisticsKind, query: Record<string, string | undefined>): Promise<ApiResult<T>> {
  return apiCall<T>("GET", `/statistics/${kind}`, { query });
}

export async function localToday() {
  await connection();
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export const getOverview = () => apiGet<ThongKeTongQuanResponse>("/statistics/overview");

export async function getMonthlyShots(months = 6) {
  const today = await localToday();
  const start = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - months, 1);
  const tuNgay = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-01`;
  const data = await apiGet<ThongKeTiemChungResponse>("/statistics/vaccinations", { tuNgay, denNgay: today, nhomTheo: "THANG" });
  return data.theoKy.map((k) => ({ nhan: `T${Number(k.ky.slice(5, 7))}`, soMuiTiem: k.soMuiTiem }));
}

export async function getPendingRegistrations(limit = 5) {
  const rows = await apiGetAll<DangKyTiemResponse>("/registrations", { trangThai: "CHO_XAC_NHAN" });
  return rows.sort((a, b) => b.ngayDangKy.localeCompare(a.ngayDangKy)).slice(0, limit);
}
