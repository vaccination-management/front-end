"use server";

import type { ThacMacTuVanResponse } from "@/lib/consultations";
import type { ThongTinDichBenhRequest } from "@/lib/epidemics";
import type { LoaiPhanHoiResponse } from "@/lib/feedback";
import type { PlannedDose } from "@/lib/mock-medical";
import type { NhacLichTiemRequest, NhacLichTiemResponse } from "@/lib/reminders";
import type { ThongTinDichBenhResponse } from "@/lib/types";
import { apiCall, type ApiResult } from "./server";
import { getPlannedDoses } from "./staff-care";

type ReminderRef = Pick<NhacLichTiemResponse, "maNhacLich">;
type QuestionRef = Pick<ThacMacTuVanResponse, "maCauHoi">;
type TypeRef = Pick<LoaiPhanHoiResponse, "maLoaiPhanHoi">;
type EpidemicRef = Pick<ThongTinDichBenhResponse, "maDichBenh">;

export async function plannedDosesAction(maNguoiDung: number): Promise<PlannedDose[]> {
  return getPlannedDoses(maNguoiDung);
}

export async function saveReminderAction(
  request: NhacLichTiemRequest,
  existing: ReminderRef | null,
): Promise<ApiResult<NhacLichTiemResponse>> {
  const body = { ...request, thoiGianGui: request.thoiGianGui ? `${request.thoiGianGui.slice(0, 16)}:00` : null };
  return existing
    ? apiCall<NhacLichTiemResponse>("PUT", `/reminders/${existing.maNhacLich}`, { body })
    : apiCall<NhacLichTiemResponse>("POST", "/reminders", { body });
}

export async function sendReminderAction(reminder: ReminderRef): Promise<ApiResult<NhacLichTiemResponse>> {
  return apiCall<NhacLichTiemResponse>("POST", `/reminders/${reminder.maNhacLich}/send`);
}

export async function deleteReminderAction(reminder: ReminderRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/reminders/${reminder.maNhacLich}`);
}

export async function answerConsultationAction(
  question: QuestionRef,
  noiDungTraLoi: string,
): Promise<ApiResult<ThacMacTuVanResponse>> {
  return apiCall<ThacMacTuVanResponse>("PATCH", `/consultations/${question.maCauHoi}/answer`, { body: { noiDungTraLoi } });
}

export async function updateConsultationFaqAction(
  question: QuestionRef,
  laCauHoiThuongGap: boolean,
): Promise<ApiResult<ThacMacTuVanResponse>> {
  return apiCall<ThacMacTuVanResponse>("PATCH", `/consultations/${question.maCauHoi}/faq`, { body: { laCauHoiThuongGap } });
}

export async function deleteConsultationAction(question: QuestionRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/consultations/${question.maCauHoi}`);
}

export async function saveFeedbackTypeAction(
  tenPhanHoi: string,
  existing: TypeRef | null,
): Promise<ApiResult<LoaiPhanHoiResponse>> {
  return existing
    ? apiCall<LoaiPhanHoiResponse>("PUT", `/feedback-types/${existing.maLoaiPhanHoi}`, { body: { tenPhanHoi } })
    : apiCall<LoaiPhanHoiResponse>("POST", "/feedback-types", { body: { tenPhanHoi } });
}

export async function deleteFeedbackTypeAction(type: TypeRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/feedback-types/${type.maLoaiPhanHoi}`);
}

export async function saveEpidemicAction(
  request: ThongTinDichBenhRequest,
  existing: EpidemicRef | null,
): Promise<ApiResult<ThongTinDichBenhResponse>> {
  return existing
    ? apiCall<ThongTinDichBenhResponse>("PUT", `/epidemics/${existing.maDichBenh}`, { body: request })
    : apiCall<ThongTinDichBenhResponse>("POST", "/epidemics", { body: request });
}

export async function deleteEpidemicAction(epidemic: EpidemicRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/epidemics/${epidemic.maDichBenh}`);
}
