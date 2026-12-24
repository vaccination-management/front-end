"use server";

import type {
  CreateMedicalRecordRequest,
  HoSoBenhAnRequest,
  HoSoBenhAnResponse,
  KeDonVacXinRequest,
  LichSuTiemKeDonRequest,
  LichSuTiemKeDonResponse,
  NguoiDungRequest,
  NguoiDungResponse,
} from "@/lib/types";
import { apiCall, type ApiResult } from "./server";

type RecordRef = Pick<HoSoBenhAnResponse, "maHoSo" | "maNguoiDung">;
type HistoryRef = Pick<LichSuTiemKeDonResponse, "maChiTiet">;

export async function updateMedicalRecordAction(
  record: RecordRef,
  patientRequest: NguoiDungRequest,
  recordRequest: HoSoBenhAnRequest,
): Promise<ApiResult<{ record: HoSoBenhAnResponse; patient: NguoiDungResponse }>> {
  const patient = await apiCall<NguoiDungResponse>("PUT", `/users/${record.maNguoiDung}`, { body: patientRequest });
  if (!patient.ok) return patient;
  const updated = await apiCall<HoSoBenhAnResponse>("PUT", `/medical-records/${record.maHoSo}`, { body: recordRequest });
  if (!updated.ok) return updated;
  return { ok: true, data: { record: updated.data, patient: patient.data } };
}

export async function createMedicalRecordAction(
  request: CreateMedicalRecordRequest,
): Promise<ApiResult<HoSoBenhAnResponse>> {
  return apiCall<HoSoBenhAnResponse>("POST", "/medical-records", { body: request });
}

export async function addVaccinationHistoryAction(
  record: RecordRef,
  request: LichSuTiemKeDonRequest,
): Promise<ApiResult<LichSuTiemKeDonResponse>> {
  return apiCall<LichSuTiemKeDonResponse>("POST", `/medical-records/${record.maHoSo}/histories`, { body: request });
}

export async function prescribeVaccineAction(
  record: RecordRef,
  request: KeDonVacXinRequest,
): Promise<ApiResult<LichSuTiemKeDonResponse>> {
  return apiCall<LichSuTiemKeDonResponse>("POST", `/medical-records/${record.maHoSo}/prescriptions`, { body: request });
}

export async function updateVaccinationHistoryAction(
  history: HistoryRef,
  request: LichSuTiemKeDonRequest,
): Promise<ApiResult<LichSuTiemKeDonResponse>> {
  return apiCall<LichSuTiemKeDonResponse>("PUT", `/vaccination-histories/${history.maChiTiet}`, { body: request });
}

export async function deleteVaccinationHistoryAction(history: HistoryRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/vaccination-histories/${history.maChiTiet}`);
}
