import { rules, type Rule } from "./validation";

export interface ThongTinDichBenhRequest {
  maVacXinPhong: number | null;
  thoiDiemKhaoSat: string;
  diaChi: string;
  loaiBenhDich: string;
  soNguoiBiNhiem: number | null;
  duongLayNhiem: string | null;
  tacHaiSucKhoe: string | null;
  ghiChu: string | null;
}

export const EPIDEMIC_LIMITS = { disease: 200, area: 255, route: 255, harm: 1000, note: 1000 };

export const EPIDEMIC_MESSAGES = {
  surveyDateRequired: "Thời điểm khảo sát không được để trống",
  surveyDateNotFuture: "Thời điểm khảo sát không được ở tương lai",
  areaRequired: "Khu vực (địa chỉ) không được để trống",
  areaMax: `Địa chỉ tối đa ${EPIDEMIC_LIMITS.area} ký tự`,
  diseaseRequired: "Loại bệnh dịch không được để trống",
  diseaseMax: `Loại bệnh dịch tối đa ${EPIDEMIC_LIMITS.disease} ký tự`,
  infectedNotNegative: "Số người bị nhiễm không được âm",
  routeMax: `Đường lây nhiễm tối đa ${EPIDEMIC_LIMITS.route} ký tự`,
  harmMax: `Tác hại sức khỏe tối đa ${EPIDEMIC_LIMITS.harm} ký tự`,
  noteMax: `Ghi chú tối đa ${EPIDEMIC_LIMITS.note} ký tự`,
};

export const epidemicRules = {
  surveyDate: <T>(): Rule<T>[] => [
    rules.required<T>(EPIDEMIC_MESSAGES.surveyDateRequired),
    rules.notFutureDate<T>(EPIDEMIC_MESSAGES.surveyDateNotFuture),
  ],
  area: <T>(): Rule<T>[] => [
    rules.required<T>(EPIDEMIC_MESSAGES.areaRequired),
    rules.maxLength<T>(EPIDEMIC_LIMITS.area, EPIDEMIC_MESSAGES.areaMax),
  ],
  disease: <T>(): Rule<T>[] => [
    rules.required<T>(EPIDEMIC_MESSAGES.diseaseRequired),
    rules.maxLength<T>(EPIDEMIC_LIMITS.disease, EPIDEMIC_MESSAGES.diseaseMax),
  ],
  infected: <T>(): Rule<T>[] => [rules.pattern<T>(/^\d+$/, EPIDEMIC_MESSAGES.infectedNotNegative)],
  route: <T>(): Rule<T>[] => [rules.maxLength<T>(EPIDEMIC_LIMITS.route, EPIDEMIC_MESSAGES.routeMax)],
  harm: <T>(): Rule<T>[] => [rules.maxLength<T>(EPIDEMIC_LIMITS.harm, EPIDEMIC_MESSAGES.harmMax)],
  note: <T>(): Rule<T>[] => [rules.maxLength<T>(EPIDEMIC_LIMITS.note, EPIDEMIC_MESSAGES.noteMax)],
};
