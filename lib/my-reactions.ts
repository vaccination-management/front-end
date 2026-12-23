import { mockPostVaccinationFeedbacks, type PhanHoiSauTiemResponse } from "./feedback";
import type { ApiResult } from "./mock-api";
import { mockCustomerDetail, mockVaccines } from "./mock-data";
import { mockMedicalRecords, mockRecordHistories } from "./mock-medical";
import type { LichSuTiemKeDonResponse } from "./types";
import { LIMITS, MESSAGES, nowIsoDateTime, rules, type Rule } from "./validation";

export interface PhanHoiSauTiemRequest {
  maChiTiet: number | null;
  maVacXin: number | null;
  thoiGianTiem: string | null;
  diaDiemTiem: string | null;
  nhanVienPhuTrach: string | null;
  ketQuaTrieuChung: string;
}

export const REACTION_LIMITS = { symptom: LIMITS.longText, place: 255, staff: 100 };

export const REACTION_MESSAGES = {
  shotRequired: "Vui lòng chọn mũi tiêm đã tiêm tại trung tâm",
  vaccineRequired: "Vui lòng chọn vắc xin đã tiêm",
  symptomRequired: "Kết quả triệu chứng không được để trống",
  symptomMax: `Kết quả triệu chứng tối đa ${REACTION_LIMITS.symptom} ký tự`,
  placeMax: `Địa điểm tiêm tối đa ${REACTION_LIMITS.place} ký tự`,
  staffMax: `Nhân viên phụ trách tối đa ${REACTION_LIMITS.staff} ký tự`,
};

export const reactionRules = {
  symptom: <T>(): Rule<T>[] => [
    rules.required<T>(REACTION_MESSAGES.symptomRequired),
    rules.maxLength<T>(REACTION_LIMITS.symptom, REACTION_MESSAGES.symptomMax),
  ],
  shotTime: <T>(): Rule<T>[] => [rules.notFutureDateTime<T>(MESSAGES.shotTimeNotFuture)],
  place: <T>(): Rule<T>[] => [rules.maxLength<T>(REACTION_LIMITS.place, REACTION_MESSAGES.placeMax)],
  staff: <T>(): Rule<T>[] => [rules.maxLength<T>(REACTION_LIMITS.staff, REACTION_MESSAGES.staffMax)],
};

const customerId = mockCustomerDetail.maNguoiDung ?? 0;

export function myShots(): LichSuTiemKeDonResponse[] {
  const record = mockMedicalRecords.find((r) => r.maNguoiDung === customerId);
  return (record ? (mockRecordHistories[record.maHoSo] ?? []) : [])
    .filter((h) => h.loaiBanGhi === "TIEM")
    .sort((a, b) => b.thoiGianTiem.localeCompare(a.thoiGianTiem));
}

export function myReactions(): PhanHoiSauTiemResponse[] {
  return mockPostVaccinationFeedbacks
    .filter((f) => f.maNguoiDung === customerId)
    .sort((a, b) => b.ngayGui.localeCompare(a.ngayGui));
}

const wait = (ms = 800) => new Promise((resolve) => setTimeout(resolve, ms));
let nextReactionId = 40;

export async function mockSubmitReaction(request: PhanHoiSauTiemRequest): Promise<ApiResult<PhanHoiSauTiemResponse>> {
  await wait();
  const shot = request.maChiTiet != null ? myShots().find((s) => s.maChiTiet === request.maChiTiet) : null;
  const vaccine = mockVaccines.find((v) => v.maVacXin === (shot?.maVacXin ?? request.maVacXin));
  if (!vaccine)
    return {
      ok: false,
      error: {
        timestamp: new Date().toISOString(),
        status: 400,
        error: "Bad Request",
        message: "Vui lòng chọn mũi tiêm hoặc vắc xin",
        path: "/api/v1/post-vaccination-feedbacks",
      },
    };
  return {
    ok: true,
    data: {
      maPhanHoi: nextReactionId++,
      maNguoiDung: customerId,
      tenNguoiDung: mockCustomerDetail.hoTen ?? "",
      soDienThoai: mockCustomerDetail.soDienThoai,
      maChiTiet: shot?.maChiTiet ?? null,
      maVacXin: vaccine.maVacXin,
      tenVacXin: vaccine.tenVacXin,
      maLoKho: shot?.maLoKho ?? null,
      soLo: shot?.soLo ?? null,
      thoiGianTiem: shot ? shot.thoiGianTiem : request.thoiGianTiem ? `${request.thoiGianTiem.slice(0, 16)}:00` : null,
      diaDiemTiem: shot ? shot.diaDiem : request.diaDiemTiem,
      nhanVienPhuTrach: shot ? shot.tenNhanVien : request.nhanVienPhuTrach,
      ketQuaTrieuChung: request.ketQuaTrieuChung,
      ngayGui: `${nowIsoDateTime()}:00`,
    },
  };
}
