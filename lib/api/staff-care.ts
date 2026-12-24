import type { ThacMacTuVanResponse } from "@/lib/consultations";
import type { LoaiPhanHoiResponse } from "@/lib/feedback";
import { computeNextDoses, type PlannedDose } from "@/lib/next-doses";
import type { NhacLichTiemResponse } from "@/lib/reminders";
import type {
  HoSoBenhAnResponse,
  LichSuTiemKeDonResponse,
  NguoiDungResponse,
  ThongTinDichBenhResponse,
} from "@/lib/types";
import { apiCall, apiGetAll, apiGetOrNull } from "./server";

export { getPublicVaccines as getVaccines } from "./public";

const isId = (id: string) => /^\d+$/.test(id);

export const getCustomers = () => apiGetAll<NguoiDungResponse>("/users");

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

export const getConsultation = (id: string) =>
  isId(id) ? apiGetOrNull<ThacMacTuVanResponse>(`/consultations/${id}`) : Promise.resolve(null);

export const getFeedbackTypes = () => apiGetAll<LoaiPhanHoiResponse>("/feedback-types");

export const getEpidemic = (id: string) =>
  isId(id) ? apiGetOrNull<ThongTinDichBenhResponse>(`/epidemics/${id}`, undefined, { anonymous: true }) : Promise.resolve(null);

export const getCustomer = (maNguoiDung: number) => apiGetOrNull<NguoiDungResponse>(`/users/${maNguoiDung}`);
