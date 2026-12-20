import type { TrangThaiDangKy, VaiTro } from "./types";

const numberFormatter = new Intl.NumberFormat("vi-VN");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return "—";
  return `${numberFormatter.format(value)} ₫`;
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1).replace(".", ",")} tỷ ₫`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".", ",")} triệu ₫`;
  return formatCurrency(value);
}

function splitLocalDateTime(value: string) {
  const [date, time = ""] = value.split("T");
  const [year, month, day] = date.split("-");
  const [hour = "00", minute = "00"] = time.split(":");
  return { year, month, day, hour, minute };
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const { year, month, day } = splitLocalDateTime(value);
  return `${day}/${month}/${year}`;
}

export function formatTime(value: string | null | undefined): string {
  if (!value) return "—";
  const { hour, minute } = splitLocalDateTime(value);
  return `${hour}:${minute}`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  return `${formatTime(value)} · ${formatDate(value)}`;
}

export const ROLE_LABELS: Record<VaiTro, string> = {
  ADMIN: "Quản trị viên",
  NV_Y_TE: "Nhân viên y tế",
  NV_KHO: "Nhân viên kho",
  NV_TAI_CHINH: "Nhân viên tài chính",
  NV_HO_TRO: "Nhân viên hỗ trợ",
  NGUOI_DUNG: "Khách hàng",
};

export const REGISTRATION_STATUS: Record<
  TrangThaiDangKy,
  { label: string; className: string }
> = {
  CHO_XAC_NHAN: { label: "Chờ xác nhận", className: "bg-amber-50 text-amber-700 ring-amber-600/20" },
  DA_XAC_NHAN: { label: "Đã xác nhận", className: "bg-sky-50 text-sky-700 ring-sky-600/20" },
  DA_TIEM: { label: "Đã tiêm", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  DA_HUY: { label: "Đã hủy", className: "bg-slate-100 text-slate-600 ring-slate-500/20" },
  VANG_MAT: { label: "Vắng mặt", className: "bg-rose-50 text-rose-700 ring-rose-600/20" },
};
