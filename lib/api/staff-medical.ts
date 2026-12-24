import type { HoSoBenhAnResponse, LichSuTiemKeDonResponse, NguoiDungResponse } from "@/lib/types";
import { apiGetAll, apiGetOrNull } from "./server";

export { getPublicVaccines as getVaccines } from "./public";

const isId = (id: string) => /^\d+$/.test(id);

export const getMedicalRecords = () => apiGetAll<HoSoBenhAnResponse>("/medical-records");

export const getCustomers = () => apiGetAll<NguoiDungResponse>("/users");

export async function getRecordBundle(id: string) {
  if (!isId(id)) return null;
  const record = await apiGetOrNull<HoSoBenhAnResponse>(`/medical-records/${id}`);
  if (!record) return null;
  const [patient, histories] = await Promise.all([
    apiGetOrNull<NguoiDungResponse>(`/users/${record.maNguoiDung}`),
    apiGetAll<LichSuTiemKeDonResponse>(`/medical-records/${record.maHoSo}/histories`),
  ]);
  histories.sort((a, b) => b.thoiGianTiem.localeCompare(a.thoiGianTiem));
  return { record, patient, histories };
}

export async function getHistoryBundle(id: string, historyId: string) {
  const bundle = await getRecordBundle(id);
  const history = bundle?.histories.find((h) => String(h.maChiTiet) === historyId);
  return bundle && history ? { ...bundle, history } : null;
}
