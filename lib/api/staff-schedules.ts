import type {
  DangKyTheoLichResponse,
  DangKyTiemResponse,
  KhoVacXinResponse,
  LichTiemChungResponse,
  NguoiDungResponse,
  NhanVienPhuTrachResponse,
} from "@/lib/types";
import { apiGet, apiGetAll, apiGetOrNull } from "./server";

export { getPublicVaccines as getVaccines, getUpcomingSchedules } from "./public";

const isId = (id: string) => /^\d+$/.test(id);

export const getSchedule = (id: string) =>
  isId(id) ? apiGetOrNull<LichTiemChungResponse>(`/vaccination-schedules/${id}`) : Promise.resolve(null);

export const getScheduleRegistrations = (maLichTiem: number) =>
  apiGetAll<DangKyTheoLichResponse>(`/vaccination-schedules/${maLichTiem}/registrations`);

// Not /employees: that list is ADMIN-only, while medical staff also create and edit schedules.
export const getActiveMedicalStaff = () =>
  apiGet<NhanVienPhuTrachResponse[]>("/vaccination-schedules/lookups/medical-staff");

export const getRegistration = (id: string) =>
  isId(id) ? apiGetOrNull<DangKyTiemResponse>(`/registrations/${id}`) : Promise.resolve(null);

export const getUsableLots = (maDangKy: number) =>
  apiGet<KhoVacXinResponse[]>(`/registrations/${maDangKy}/usable-lots`);

export const getCustomers = () => apiGetAll<NguoiDungResponse>("/users");
