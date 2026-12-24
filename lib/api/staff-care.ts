import type { ThacMacTuVanResponse } from "@/lib/consultations";
import type { LoaiPhanHoiResponse, PhanHoiCapCaoResponse, PhanHoiSauTiemResponse } from "@/lib/feedback";
import { computeNextDoses, type PlannedDose } from "@/lib/mock-medical";
import type { NhacLichTiemResponse } from "@/lib/reminders";
import type {
  HoSoBenhAnResponse,
  LichSuTiemKeDonResponse,
  NguoiDungResponse,
  ThongTinDichBenhResponse,
} from "@/lib/types";
import { apiCall, apiGetAll, apiGetOrNull } from "./server";

export { getPublicEpidemics as getEpidemics, getPublicVaccines as getVaccines } from "./public";

const isId = (id: string) => /^\d+$/.test(id);
const byNewest = <T>(key: (item: T) => string) => (a: T, b: T) => key(b).localeCompare(key(a));

export const getCustomers = () => apiGetAll<NguoiDungResponse>("/users");

export const getReminders = async () =>
  (await apiGetAll<NhacLichTiemResponse>("/reminders")).sort(byNewest((r) => r.thoiGianGui));

export const getReminder = (id: string) =>
  isId(id) ? apiGetOrNull<NhacLichTiemResponse>(`/reminders/${id}`) : Promise.resolve(null);

export async function getPlannedDoses(maNguoiDung: number): Promise<PlannedDose[]> {
  const records = await apiCall<{ content: HoSoBenhAnResponse[] }>("GET", "/medical-records", {
    query: { maNguoiDung, size: 1 },
  });
  const record = records.ok ? records.data.content[0] : undefined;
  if (!record) return [];
  const histories = await apiCall<{ content: LichSuTiemKeDonResponse[] }>(
    "GET",
    `/medical-records/${record.maHoSo}/histories`,
    { query: { size: 100 } },
  );
  return histories.ok ? computeNextDoses(histories.data.content) : [];
}

export const getConsultations = async () =>
  (await apiGetAll<ThacMacTuVanResponse>("/consultations")).sort(byNewest((q) => q.ngayTao));

export const getConsultation = (id: string) =>
  isId(id) ? apiGetOrNull<ThacMacTuVanResponse>(`/consultations/${id}`) : Promise.resolve(null);

export const getPostVaccinationFeedbacks = async () =>
  (await apiGetAll<PhanHoiSauTiemResponse>("/post-vaccination-feedbacks")).sort(byNewest((f) => f.ngayGui));

export const getDirectorFeedbacks = async () =>
  (await apiGetAll<PhanHoiCapCaoResponse>("/feedbacks")).sort(byNewest((f) => f.ngayGui));

export const getFeedbackTypes = () => apiGetAll<LoaiPhanHoiResponse>("/feedback-types");

export const getEpidemic = (id: string) =>
  isId(id) ? apiGetOrNull<ThongTinDichBenhResponse>(`/epidemics/${id}`, undefined, { anonymous: true }) : Promise.resolve(null);

export const getCustomer = (maNguoiDung: number) => apiGetOrNull<NguoiDungResponse>(`/users/${maNguoiDung}`);
