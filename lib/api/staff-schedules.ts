import type {
  DangKyTheoLichResponse,
  DangKyTiemResponse,
  KhoVacXinResponse,
  LichTiemChungResponse,
  NguoiDungResponse,
  NhanVienResponse,
} from "@/lib/types";
import { apiGet, apiGetAll, apiGetOrNull } from "./server";

export { getPublicVaccines as getVaccines, getUpcomingSchedules } from "./public";

const isId = (id: string) => /^\d+$/.test(id);

export const getSchedules = async () =>
  (await apiGetAll<LichTiemChungResponse>("/vaccination-schedules")).sort((a, b) =>
    a.thoiGianTiem.localeCompare(b.thoiGianTiem),
  );

export const getSchedule = (id: string) =>
  isId(id) ? apiGetOrNull<LichTiemChungResponse>(`/vaccination-schedules/${id}`) : Promise.resolve(null);

export const getScheduleRegistrations = (maLichTiem: number) =>
  apiGetAll<DangKyTheoLichResponse>(`/vaccination-schedules/${maLichTiem}/registrations`);

export const getActiveMedicalStaff = async () =>
  (await apiGetAll<NhanVienResponse>("/employees")).filter(
    (e) => e.tenVaiTro === "NV_Y_TE" && e.trangThai === "HOAT_DONG",
  );

export const getRegistrations = async () =>
  (await apiGetAll<DangKyTiemResponse>("/registrations")).sort((a, b) => b.ngayDangKy.localeCompare(a.ngayDangKy));

export const getRegistration = (id: string) =>
  isId(id) ? apiGetOrNull<DangKyTiemResponse>(`/registrations/${id}`) : Promise.resolve(null);

export const getUsableLots = (maDangKy: number) =>
  apiGet<KhoVacXinResponse[]>(`/registrations/${maDangKy}/usable-lots`);

export const getCustomers = () => apiGetAll<NguoiDungResponse>("/users");
