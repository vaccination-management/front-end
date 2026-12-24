import type {
  GioiTinh,
  LoaiBanGhi,
  LoaiPhieu,
  TinhTrangLoKho,
  TrangThaiDangKy,
  TrangThaiTaiKhoan,
  VaiTro,
} from "./types";

export const GENDER_LABELS: Record<GioiTinh, string> = {
  NAM: "Nam",
  NU: "Nữ",
  KHAC: "Khác",
};

export const ACCOUNT_STATUS: Record<TrangThaiTaiKhoan, { label: string; className: string }> = {
  HOAT_DONG: { label: "Đang hoạt động", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  BI_KHOA: { label: "Đã bị khóa", className: "bg-rose-50 text-rose-700 ring-rose-600/20" },
};

export const LOT_STATUS: Record<TinhTrangLoKho, { label: string; className: string }> = {
  CON_HANG: { label: "Còn hàng", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  HET_HANG: { label: "Hết hàng", className: "bg-slate-100 text-slate-600 ring-slate-500/20" },
  HET_HAN: { label: "Hết hạn", className: "bg-rose-50 text-rose-700 ring-rose-600/20" },
};

export const RECEIPT_TYPE: Record<LoaiPhieu, { label: string; className: string }> = {
  NHAP: { label: "Nhập kho", className: "bg-teal-50 text-teal-800 ring-teal-600/20" },
  XUAT: { label: "Xuất kho", className: "bg-amber-50 text-amber-800 ring-amber-600/20" },
};

export const RECORD_TYPE: Record<LoaiBanGhi, { label: string; className: string }> = {
  TIEM: { label: "Đã tiêm", className: "bg-teal-50 text-teal-800 ring-teal-600/20" },
  KE_DON: { label: "Kê đơn", className: "bg-violet-50 text-violet-700 ring-violet-600/20" },
};

export function formatAge(birthDate: string | null | undefined, today: string | undefined): string {
  if (!birthDate || !today) return "—";
  const [by, bm, bd] = birthDate.slice(0, 10).split("-").map(Number);
  const [ty, tm, td] = today.slice(0, 10).split("-").map(Number);
  let months = (ty - by) * 12 + (tm - bm);
  if (td < bd) months -= 1;
  if (months < 0) return "—";
  if (months < 24) return `${months} tháng tuổi`;
  return `${Math.floor(months / 12)} tuổi`;
}

export const ROLE_BADGE: Record<VaiTro, string> = {
  ADMIN: "bg-violet-50 text-violet-700 ring-violet-600/20",
  NV_Y_TE: "bg-teal-50 text-teal-800 ring-teal-600/20",
  NV_KHO: "bg-sky-50 text-sky-700 ring-sky-600/20",
  NV_TAI_CHINH: "bg-amber-50 text-amber-800 ring-amber-600/20",
  NV_HO_TRO: "bg-pink-50 text-pink-700 ring-pink-600/20",
  NGUOI_DUNG: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export function getInitials(name: string | null | undefined, fallback = "?"): string {
  // Only words that start with a letter count, so "(test)" or "2" never become initials.
  const words = (name ?? "").trim().split(/\s+/).filter((w) => /^\p{L}/u.test(w));
  if (words.length === 0) return fallback.slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[words.length - 2][0] + words[words.length - 1][0]).toUpperCase();
}

const numberFormatter = new Intl.NumberFormat("vi-VN");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return "—";
  return `${numberFormatter.format(value)} ₫`;
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1).replace(".", ",")} tỷ ₫`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".", ",")} triệu ₫`;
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
