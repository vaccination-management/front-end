import { fieldRules, MESSAGES, rules, type Rule } from "./validation";

export type TrangThaiGui = "CHO_GUI" | "DA_GUI" | "THAT_BAI";

export interface NhacLichTiemResponse {
  maNhacLich: number;
  maNguoiDung: number;
  tenNguoiDung: string;
  maNhanVien: number | null;
  tenNhanVien: string | null;
  email: string | null;
  thoiGianGui: string;
  trangThaiGui: TrangThaiGui;
  tuDong: boolean;
  ghiChu: string | null;
  thoiGianDaGui: string | null;
  loiGui: string | null;
}

export interface NhacLichTiemRequest {
  maNguoiDung: number;
  email: string | null;
  thoiGianGui: string | null;
  ghiChu: string | null;
}

export const SEND_STATUS: Record<TrangThaiGui, { label: string; className: string }> = {
  CHO_GUI: { label: "Chờ gửi", className: "bg-amber-50 text-amber-700 ring-amber-600/20" },
  DA_GUI: { label: "Đã gửi", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  THAT_BAI: { label: "Gửi thất bại", className: "bg-rose-50 text-rose-700 ring-rose-600/20" },
};

export const REMINDER_MESSAGES = {
  noEmail: "Khách hàng chưa có email tài khoản, vui lòng nhập email nhận nhắc lịch",
  sentCannotEdit: "Nhắc lịch đã được gửi, không thể sửa; hãy tạo nhắc lịch mới",
  sentCannotResend: "Nhắc lịch đã được gửi; hãy tạo nhắc lịch mới nếu muốn gửi lại",
};

export const reminderRules = {
  customer: <T>(): Rule<T>[] => [rules.required<T>(MESSAGES.customerRequired)],
  email: <T>(): Rule<T>[] => fieldRules.optionalEmail<T>(),
  note: <T>(): Rule<T>[] => fieldRules.recordNote<T>(),
};
