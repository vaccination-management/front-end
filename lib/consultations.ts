import type { ApiResult } from "./mock-api";
import { mockFaqs, mockStaffDetail } from "./mock-data";
import { LIMITS, nowIsoDateTime, rules, type Rule } from "./validation";

export interface ThacMacTuVanResponse {
  maCauHoi: number;
  maNguoiDung: number | null;
  tenNguoiDung: string | null;
  email: string;
  noiDungCauHoi: string;
  ngayTao: string;
  noiDungTraLoi: string | null;
  thoiGianTraLoi: string | null;
  maNhanVien: number | null;
  tenNhanVien: string | null;
  laCauHoiThuongGap: boolean;
}

export const CONSULTATION_MESSAGES = {
  answerRequired: "Nội dung trả lời không được để trống",
  answerMax: `Nội dung trả lời tối đa ${LIMITS.question} ký tự`,
  faqNeedsAnswer: "Câu hỏi chưa được trả lời, không thể đưa vào câu hỏi thường gặp",
};

export const consultationRules = {
  answer: <T>(): Rule<T>[] => [
    rules.required<T>(CONSULTATION_MESSAGES.answerRequired),
    rules.maxLength<T>(LIMITS.question, CONSULTATION_MESSAGES.answerMax),
  ],
};

const staff = { maNhanVien: 6, tenNhanVien: "Lê Thị Hoa" };

const faqRows: ThacMacTuVanResponse[] = mockFaqs.map((f, i) => ({
  maCauHoi: f.maCauHoi,
  maNguoiDung: i % 2 === 0 ? 22 : null,
  tenNguoiDung: i % 2 === 0 ? "Phạm Thị Bích Ngọc" : null,
  email: i % 2 === 0 ? "ngoc.pham@email.local" : `khach${f.maCauHoi}@gmail.local`,
  noiDungCauHoi: f.noiDungCauHoi,
  ngayTao: `${f.thoiGianTraLoi.slice(0, 10)}T07:30:00`,
  noiDungTraLoi: f.noiDungTraLoi,
  thoiGianTraLoi: f.thoiGianTraLoi,
  ...staff,
  laCauHoiThuongGap: true,
}));

export const mockConsultations: ThacMacTuVanResponse[] = [
  {
    maCauHoi: 17,
    maNguoiDung: null,
    tenNguoiDung: null,
    email: "tranthuy.me@gmail.local",
    noiDungCauHoi:
      "Bé nhà em 7 tháng tuổi, vừa bị sốt nhẹ 2 ngày trước, giờ đã hết sốt. Cuối tuần này em đưa bé đi tiêm 6 trong 1 mũi 3 được không ạ?",
    ngayTao: "2026-12-21T21:14:00",
    noiDungTraLoi: null,
    thoiGianTraLoi: null,
    maNhanVien: null,
    tenNhanVien: null,
    laCauHoiThuongGap: false,
  },
  {
    maCauHoi: 16,
    maNguoiDung: 15,
    tenNguoiDung: "Nguyễn Văn An",
    email: "an.nguyen@email.local",
    noiDungCauHoi: "Tôi đã quá hạn mũi Qdenga thứ 2 khoảng 1 tuần, có cần tiêm lại từ đầu không?",
    ngayTao: "2026-12-21T10:02:00",
    noiDungTraLoi: null,
    thoiGianTraLoi: null,
    maNhanVien: null,
    tenNhanVien: null,
    laCauHoiThuongGap: false,
  },
  {
    maCauHoi: 15,
    maNguoiDung: 58,
    tenNguoiDung: "Trịnh Thu Hà",
    email: "ha.trinh@email.local",
    noiDungCauHoi: "Người bị tăng huyết áp đang uống thuốc có tiêm vắc xin phế cầu được không?",
    ngayTao: "2026-12-20T15:40:00",
    noiDungTraLoi: null,
    thoiGianTraLoi: null,
    maNhanVien: null,
    tenNhanVien: null,
    laCauHoiThuongGap: false,
  },
  {
    maCauHoi: 14,
    maNguoiDung: null,
    tenNguoiDung: null,
    email: "hoangnam.dn@gmail.local",
    noiDungCauHoi: "Trung tâm có nhận thanh toán bằng chuyển khoản không? Có xuất hóa đơn VAT cho công ty không?",
    ngayTao: "2026-12-18T09:20:00",
    noiDungTraLoi:
      "Trung tâm nhận tiền mặt, thẻ và chuyển khoản tại quầy thu ngân. Hóa đơn VAT được xuất trong ngày khi anh/chị cung cấp thông tin công ty lúc thanh toán.",
    thoiGianTraLoi: "2026-12-18T11:05:00",
    ...staff,
    laCauHoiThuongGap: false,
  },
  {
    maCauHoi: 12,
    maNguoiDung: 22,
    tenNguoiDung: "Phạm Thị Bích Ngọc",
    email: "ngoc.pham@email.local",
    noiDungCauHoi: "Đang cho con bú có tiêm vắc xin cúm được không ạ?",
    ngayTao: "2026-12-10T08:45:00",
    noiDungTraLoi:
      "Được. Vắc xin cúm bất hoạt an toàn cho phụ nữ đang cho con bú và không ảnh hưởng đến sữa mẹ. Chị nên thông báo cho bác sĩ khám sàng lọc trước khi tiêm.",
    thoiGianTraLoi: "2026-12-10T14:30:00",
    maNhanVien: 2,
    tenNhanVien: "Trần Thị Lan",
    laCauHoiThuongGap: false,
  },
  ...faqRows,
];

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));

function conflict(message: string, path: string): ApiResult<never> {
  return {
    ok: false,
    error: { timestamp: new Date().toISOString(), status: 409, error: "Conflict", message, path },
  };
}

export async function mockAnswerConsultation(
  question: ThacMacTuVanResponse,
  noiDungTraLoi: string,
): Promise<ApiResult<ThacMacTuVanResponse>> {
  await wait(800);
  return {
    ok: true,
    data: {
      ...question,
      noiDungTraLoi,
      thoiGianTraLoi: `${nowIsoDateTime()}:00`,
      maNhanVien: mockStaffDetail.maNhanVien,
      tenNhanVien: mockStaffDetail.hoTen,
    },
  };
}

export async function mockUpdateConsultationFaq(
  question: ThacMacTuVanResponse,
  laCauHoiThuongGap: boolean,
): Promise<ApiResult<ThacMacTuVanResponse>> {
  await wait(500);
  if (laCauHoiThuongGap && !question.noiDungTraLoi)
    return conflict(CONSULTATION_MESSAGES.faqNeedsAnswer, `/api/v1/consultations/${question.maCauHoi}/faq`);
  return { ok: true, data: { ...question, laCauHoiThuongGap } };
}

export async function mockDeleteConsultation(question: ThacMacTuVanResponse): Promise<ApiResult<null>> {
  await wait(600);
  void question;
  return { ok: true, data: null };
}

export function findConsultation(id: string) {
  return mockConsultations.find((q) => String(q.maCauHoi) === id) ?? null;
}

export function consultationParams() {
  return mockConsultations.map((q) => ({ id: String(q.maCauHoi) }));
}
