import { mockCustomers } from "./customers";
import type { ApiResult } from "./mock-api";
import { mockStaffDetail } from "./mock-data";
import { computeNextDoses, mockMedicalRecords, mockRecordHistories, type PlannedDose } from "./mock-medical";
import type { NguoiDungResponse } from "./types";
import { fieldRules, MESSAGES, nowIsoDateTime, rules, type Rule } from "./validation";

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

export function plannedDosesOf(maNguoiDung: number): PlannedDose[] {
  const record = mockMedicalRecords.find((r) => r.maNguoiDung === maNguoiDung);
  return record ? computeNextDoses(mockRecordHistories[record.maHoSo] ?? []) : [];
}

function reminder(
  maNhacLich: number,
  maNguoiDung: number,
  thoiGianGui: string,
  trangThaiGui: TrangThaiGui,
  extra: Partial<NhacLichTiemResponse> = {},
): NhacLichTiemResponse {
  const customer = mockCustomers.find((c) => c.maNguoiDung === maNguoiDung)!;
  const tuDong = extra.tuDong ?? false;
  return {
    maNhacLich,
    maNguoiDung,
    tenNguoiDung: customer.hoTen,
    maNhanVien: tuDong ? null : 6,
    tenNhanVien: tuDong ? null : "Lê Thị Hoa",
    email: customer.email,
    thoiGianGui,
    trangThaiGui,
    tuDong,
    ghiChu: null,
    thoiGianDaGui: trangThaiGui === "DA_GUI" ? thoiGianGui : null,
    loiGui: null,
    ...extra,
  };
}

export const mockReminders: NhacLichTiemResponse[] = [
  reminder(48, 15, "2027-02-17T08:00:00", "CHO_GUI", {
    ghiChu: "Nhắc mũi 3 Gardasil 9, khách muốn tiêm buổi sáng.",
  }),
  reminder(47, 44, "2026-12-25T07:00:00", "CHO_GUI", {
    tuDong: true,
    email: "levantam@email.local",
  }),
  reminder(46, 44, "2026-12-21T07:00:00", "THAT_BAI", {
    tuDong: true,
    email: null,
    loiGui: REMINDER_MESSAGES.noEmail,
  }),
  reminder(45, 61, "2026-12-21T07:00:00", "THAT_BAI", {
    tuDong: true,
    email: null,
    loiGui: REMINDER_MESSAGES.noEmail,
  }),
  reminder(44, 58, "2026-12-20T09:30:00", "THAT_BAI", {
    email: "ha.trinh@email.local",
    loiGui: "550 5.1.1 Mailbox unavailable: địa chỉ nhận không tồn tại",
  }),
  reminder(43, 15, "2026-12-12T07:00:00", "DA_GUI", {
    tuDong: true,
    thoiGianDaGui: "2026-12-12T07:00:12",
  }),
  reminder(41, 22, "2026-12-10T14:00:00", "DA_GUI", {
    ghiChu: "Khách hỏi lịch tiêm nhắc mũi 2 HPV qua hotline.",
    thoiGianDaGui: "2026-12-10T14:00:40",
  }),
  reminder(39, 58, "2026-10-08T07:00:00", "DA_GUI", {
    tuDong: true,
    thoiGianDaGui: "2026-10-08T07:00:09",
  }),
  reminder(36, 80, "2026-09-01T10:00:00", "DA_GUI", {
    maNhanVien: 1,
    tenNhanVien: "Trần Quốc Huy",
    thoiGianDaGui: "2026-09-01T10:00:31",
  }),
];

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
let nextReminderId = 49;

function failure(status: number, message: string, path: string): ApiResult<never> {
  return {
    ok: false,
    error: {
      timestamp: new Date().toISOString(),
      status,
      error: status === 409 ? "Conflict" : "Bad Request",
      message,
      path,
    },
  };
}

const asSeconds = (value: string) => (value.length === 16 ? `${value}:00` : value);

export async function mockSaveReminder(
  request: NhacLichTiemRequest,
  existing: NhacLichTiemResponse | null,
  customer: NguoiDungResponse,
): Promise<ApiResult<NhacLichTiemResponse>> {
  await wait();
  const path = existing ? `/api/v1/reminders/${existing.maNhacLich}` : "/api/v1/reminders";
  if (existing?.trangThaiGui === "DA_GUI") return failure(409, REMINDER_MESSAGES.sentCannotEdit, path);
  const email = request.email ?? customer.email;
  if (!email) return failure(400, REMINDER_MESSAGES.noEmail, path);
  return {
    ok: true,
    data: {
      maNhacLich: existing?.maNhacLich ?? nextReminderId++,
      maNguoiDung: customer.maNguoiDung,
      tenNguoiDung: customer.hoTen,
      maNhanVien: existing ? existing.maNhanVien : mockStaffDetail.maNhanVien,
      tenNhanVien: existing ? existing.tenNhanVien : mockStaffDetail.hoTen,
      email,
      thoiGianGui: asSeconds(request.thoiGianGui ?? nowIsoDateTime()),
      trangThaiGui: "CHO_GUI",
      tuDong: existing?.tuDong ?? false,
      ghiChu: request.ghiChu,
      thoiGianDaGui: null,
      loiGui: null,
    },
  };
}

export async function mockSendReminder(reminder: NhacLichTiemResponse): Promise<ApiResult<NhacLichTiemResponse>> {
  await wait(900);
  const path = `/api/v1/reminders/${reminder.maNhacLich}/send`;
  if (reminder.trangThaiGui === "DA_GUI") return failure(409, REMINDER_MESSAGES.sentCannotResend, path);
  const sentAt = `${nowIsoDateTime()}:00`;
  if (!reminder.email)
    return { ok: true, data: { ...reminder, trangThaiGui: "THAT_BAI", loiGui: REMINDER_MESSAGES.noEmail } };
  return { ok: true, data: { ...reminder, trangThaiGui: "DA_GUI", thoiGianDaGui: sentAt, loiGui: null } };
}

export async function mockDeleteReminder(reminder: NhacLichTiemResponse): Promise<ApiResult<null>> {
  await wait(600);
  void reminder;
  return { ok: true, data: null };
}

export function findReminder(id: string) {
  return mockReminders.find((r) => String(r.maNhacLich) === id) ?? null;
}

export function reminderParams() {
  return mockReminders.map((r) => ({ id: String(r.maNhacLich) }));
}
