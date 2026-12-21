import type { ApiResult } from "./mock-api";
import { mockSchedules, mockVaccines } from "./mock-data";
import type { VacXinResponse } from "./types";
import { nowIsoDateTime, rules, type Rule } from "./validation";

export interface VacXinRequest {
  tenVacXin: string;
  loaiVacXin: string | null;
  phongTriBenh: string | null;
  soGiayPhep: string | null;
  nuocSanXuat: string | null;
  hamLuong: string | null;
  dieuKienBaoQuan: string | null;
  doTuoiTiemChung: string | null;
  giaBan: number;
  donViTinh: string | null;
}

export const VACCINE_LIMITS = {
  name: 200,
  type: 100,
  disease: 255,
  license: 50,
  country: 100,
  strength: 100,
  storage: 255,
  age: 100,
  unit: 20,
  price: 16,
};

export const VACCINE_MESSAGES = {
  nameRequired: "Tên vắc xin không được để trống",
  nameMax: `Tên vắc xin tối đa ${VACCINE_LIMITS.name} ký tự`,
  typeMax: `Loại vắc xin tối đa ${VACCINE_LIMITS.type} ký tự`,
  diseaseMax: `Phòng trị bệnh tối đa ${VACCINE_LIMITS.disease} ký tự`,
  licenseMax: `Số giấy phép tối đa ${VACCINE_LIMITS.license} ký tự`,
  countryMax: `Nước sản xuất tối đa ${VACCINE_LIMITS.country} ký tự`,
  strengthMax: `Hàm lượng tối đa ${VACCINE_LIMITS.strength} ký tự`,
  storageMax: `Điều kiện bảo quản tối đa ${VACCINE_LIMITS.storage} ký tự`,
  ageMax: `Độ tuổi tiêm chủng tối đa ${VACCINE_LIMITS.age} ký tự`,
  priceRequired: "Giá bán không được để trống",
  unitMax: `Đơn vị tính tối đa ${VACCINE_LIMITS.unit} ký tự`,
  duplicateLicense: "Số giấy phép đã được dùng cho vắc xin khác",
};

export const vaccineRules = {
  name: <T>(): Rule<T>[] => [
    rules.required<T>(VACCINE_MESSAGES.nameRequired),
    rules.maxLength<T>(VACCINE_LIMITS.name, VACCINE_MESSAGES.nameMax),
  ],
  type: <T>(): Rule<T>[] => [rules.maxLength<T>(VACCINE_LIMITS.type, VACCINE_MESSAGES.typeMax)],
  disease: <T>(): Rule<T>[] => [rules.maxLength<T>(VACCINE_LIMITS.disease, VACCINE_MESSAGES.diseaseMax)],
  license: <T>(): Rule<T>[] => [rules.maxLength<T>(VACCINE_LIMITS.license, VACCINE_MESSAGES.licenseMax)],
  country: <T>(): Rule<T>[] => [rules.maxLength<T>(VACCINE_LIMITS.country, VACCINE_MESSAGES.countryMax)],
  strength: <T>(): Rule<T>[] => [rules.maxLength<T>(VACCINE_LIMITS.strength, VACCINE_MESSAGES.strengthMax)],
  storage: <T>(): Rule<T>[] => [rules.maxLength<T>(VACCINE_LIMITS.storage, VACCINE_MESSAGES.storageMax)],
  age: <T>(): Rule<T>[] => [rules.maxLength<T>(VACCINE_LIMITS.age, VACCINE_MESSAGES.ageMax)],
  price: <T>(): Rule<T>[] => [rules.required<T>(VACCINE_MESSAGES.priceRequired)],
  unit: <T>(): Rule<T>[] => [rules.maxLength<T>(VACCINE_LIMITS.unit, VACCINE_MESSAGES.unitMax)],
};

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
let nextVaccineId = 40;

function conflict(message: string, path: string): ApiResult<never> {
  return {
    ok: false,
    error: { timestamp: new Date().toISOString(), status: 409, error: "Conflict", message, path },
  };
}

export async function mockSaveVaccine(
  request: VacXinRequest,
  existing: VacXinResponse | null,
): Promise<ApiResult<VacXinResponse>> {
  await wait();
  const path = existing ? `/api/v1/vaccines/${existing.maVacXin}` : "/api/v1/vaccines";
  const license = request.soGiayPhep?.toLowerCase();
  if (
    license &&
    mockVaccines.some((v) => v.maVacXin !== existing?.maVacXin && v.soGiayPhep?.toLowerCase() === license)
  )
    return conflict(VACCINE_MESSAGES.duplicateLicense, path);
  return {
    ok: true,
    data: {
      maVacXin: existing?.maVacXin ?? nextVaccineId++,
      ...request,
      soLuongTon: existing?.soLuongTon ?? 0,
      tinhTrang: existing?.tinhTrang ?? "HET_HANG",
    },
  };
}

export async function mockDeleteVaccine(vaccine: VacXinResponse): Promise<ApiResult<null>> {
  await wait(600);
  const path = `/api/v1/vaccines/${vaccine.maVacXin}`;
  if (vaccine.soLuongTon > 0) return conflict("Vắc xin còn tồn kho, không thể xóa", path);
  const now = nowIsoDateTime();
  if (mockSchedules.some((s) => s.maVacXin === vaccine.maVacXin && s.thoiGianTiem.slice(0, 16) > now))
    return conflict("Vắc xin còn lịch tiêm sắp diễn ra, không thể xóa", path);
  return { ok: true, data: null };
}
