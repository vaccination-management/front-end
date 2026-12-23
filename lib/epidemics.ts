import type { ApiResult } from "./mock-api";
import { mockEpidemics, mockVaccines } from "./mock-data";
import type { ThongTinDichBenhResponse } from "./types";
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

const details: Record<number, Pick<ThongTinDichBenhResponse, "tacHaiSucKhoe" | "ghiChu">> = {
  1: {
    tacHaiSucKhoe: "Sốt cao đột ngột, xuất huyết dưới da, giảm tiểu cầu; có thể gây sốc sốt xuất huyết nếu không điều trị kịp thời.",
    ghiChu: "Số ca tăng 18% so với tuần trước, tập trung ở Phường 4 và Phường 6.",
  },
  2: {
    tacHaiSucKhoe: "Sốt, ho, đau họng, đau cơ; người cao tuổi và trẻ nhỏ dễ biến chứng viêm phổi.",
    ghiChu: "Khuyến cáo tiêm nhắc vắc xin cúm mùa hằng năm.",
  },
  3: {
    tacHaiSucKhoe: "Sốt, loét miệng, phát ban ở tay chân; một số ca biến chứng thần kinh ở trẻ dưới 5 tuổi.",
    ghiChu: "Chủ yếu ở trẻ mầm non; chưa có vắc xin lưu hành tại Việt Nam.",
  },
};

const vaccineName = (id: number | null) => mockVaccines.find((v) => v.maVacXin === id)?.tenVacXin ?? null;

export const mockEpidemicRecords: ThongTinDichBenhResponse[] = [
  ...mockEpidemics.map((e) => ({ ...e, ...details[e.maDichBenh] })),
  {
    maDichBenh: 4,
    maVacXinPhong: 23,
    tenVacXinPhong: vaccineName(23),
    thoiDiemKhaoSat: "2026-12-05",
    diaChi: "Đồng Nai – TP. Biên Hòa",
    loaiBenhDich: "Sởi",
    soNguoiBiNhiem: 41,
    duongLayNhiem: "Đường hô hấp, giọt bắn",
    tacHaiSucKhoe: "Sốt, phát ban toàn thân; có thể gây viêm phổi, viêm não ở trẻ chưa tiêm đủ 2 mũi.",
    ghiChu: null,
  },
  {
    maDichBenh: 5,
    maVacXinPhong: 3,
    tenVacXinPhong: vaccineName(3),
    thoiDiemKhaoSat: "2026-11-28",
    diaChi: "Hà Nội – Quận Đống Đa",
    loaiBenhDich: "Cúm B",
    soNguoiBiNhiem: 96,
    duongLayNhiem: "Đường hô hấp",
    tacHaiSucKhoe: null,
    ghiChu: "Nhiều ca ở trường tiểu học.",
  },
  {
    maDichBenh: 6,
    maVacXinPhong: 27,
    tenVacXinPhong: vaccineName(27),
    thoiDiemKhaoSat: "2026-11-15",
    diaChi: "TP.HCM – Quận 1",
    loaiBenhDich: "Viêm gan B",
    soNguoiBiNhiem: null,
    duongLayNhiem: "Đường máu, mẹ truyền sang con, quan hệ tình dục",
    tacHaiSucKhoe: "Viêm gan mạn, xơ gan, ung thư gan.",
    ghiChu: "Khảo sát sàng lọc tại cộng đồng, chưa có số liệu ca nhiễm mới.",
  },
];

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
let nextEpidemicId = 7;

export async function mockSaveEpidemic(
  request: ThongTinDichBenhRequest,
  existing: ThongTinDichBenhResponse | null,
): Promise<ApiResult<ThongTinDichBenhResponse>> {
  await wait();
  return {
    ok: true,
    data: {
      maDichBenh: existing?.maDichBenh ?? nextEpidemicId++,
      tenVacXinPhong: vaccineName(request.maVacXinPhong),
      ...request,
    },
  };
}

export async function mockDeleteEpidemic(epidemic: ThongTinDichBenhResponse): Promise<ApiResult<null>> {
  await wait(600);
  void epidemic;
  return { ok: true, data: null };
}

export function findEpidemic(id: string) {
  return mockEpidemicRecords.find((e) => String(e.maDichBenh) === id) ?? null;
}

export function epidemicParams() {
  return mockEpidemicRecords.map((e) => ({ id: String(e.maDichBenh) }));
}
