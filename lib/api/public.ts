import { connection } from "next/server";
import type {
  CauHoiThuongGapResponse,
  LichTiemChungResponse,
  ThongTinDichBenhResponse,
  VacXinResponse,
} from "@/lib/types";
import { apiGetAll, apiGetOrNull } from "./server";

const anonymous = { anonymous: true };

async function todayIso() {
  await connection();
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export const getPublicVaccines = () => apiGetAll<VacXinResponse>("/vaccines", undefined, anonymous);

export function getPublicVaccine(id: string) {
  if (!/^\d+$/.test(id)) return Promise.resolve(null);
  return apiGetOrNull<VacXinResponse>(`/vaccines/${id}`, undefined, anonymous);
}

export async function getUpcomingSchedules(maVacXin?: number): Promise<LichTiemChungResponse[]> {
  const rows = await apiGetAll<LichTiemChungResponse>(
    "/vaccination-schedules",
    { tuNgay: await todayIso(), maVacXin },
    anonymous,
  );
  return rows.sort((a, b) => a.thoiGianTiem.localeCompare(b.thoiGianTiem));
}

export async function getPublicEpidemics(maVacXinPhong?: number): Promise<ThongTinDichBenhResponse[]> {
  const rows = await apiGetAll<ThongTinDichBenhResponse>("/epidemics", { maVacXinPhong }, anonymous);
  return rows.sort((a, b) => b.thoiDiemKhaoSat.localeCompare(a.thoiDiemKhaoSat) || b.maDichBenh - a.maDichBenh);
}

export const getFaqs = () => apiGetAll<CauHoiThuongGapResponse>("/consultations/faq", undefined, anonymous);
