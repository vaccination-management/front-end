import { LIMITS, rules, type Rule } from "./validation";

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
