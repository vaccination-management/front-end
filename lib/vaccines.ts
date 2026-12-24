import { rules, type Rule } from "./validation";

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
