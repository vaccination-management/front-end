import type { TinhTrangVacXin, TrangThaiDangKy } from "./types";

export type KyThongKe = "NGAY" | "THANG" | "NAM";

export const PERIOD_LABELS: Record<KyThongKe, string> = { NGAY: "Ngày", THANG: "Tháng", NAM: "Năm" };

export interface KyDoanhThu {
  ky: string;
  tuNgay: string;
  denNgay: string;
  doanhThu: number;
  chiPhi: number;
  chenhLech: number;
  soGiaoDich: number;
}

export interface DoanhThuVacXin {
  maVacXin: number;
  tenVacXin: string;
  soLuong: number;
  doanhThu: number;
}

export interface ThongKeDoanhThuResponse {
  tuNgay: string;
  denNgay: string;
  nhomTheo: KyThongKe;
  tongDoanhThu: number;
  tongChiPhi: number;
  chenhLech: number;
  soGiaoDich: number;
  theoKy: KyDoanhThu[];
  theoVacXin: DoanhThuVacXin[];
}

export interface ThongKeTiemChungResponse {
  tuNgay: string;
  denNgay: string;
  nhomTheo: KyThongKe;
  tongMuiTiem: number;
  soNguoiDuocTiem: number;
  soPhanHoiSauTiem: number;
  theoKy: { ky: string; tuNgay: string; denNgay: string; soMuiTiem: number }[];
  theoVacXin: { maVacXin: number; tenVacXin: string; soMuiTiem: number }[];
  dangKyTheoTrangThai: { trangThai: TrangThaiDangKy; soLuong: number }[];
}

export interface TonKhoVacXin {
  maVacXin: number;
  tenVacXin: string;
  donViTinh: string | null;
  tonKhaDung: number;
  tonHetHan: number;
  soLoKhaDung: number;
  hanSuDungGanNhat: string | null;
  tinhTrang: TinhTrangVacXin;
  soLuongNhap: number;
  soLuongXuat: number;
}

export interface ThongKeTonKhoResponse {
  tuNgay: string;
  denNgay: string;
  tongTonKhaDung: number;
  tongTonHetHan: number;
  tongNhap: number;
  tongXuat: number;
  soVacXinHetHang: number;
  nguongSapHet: number;
  soLoSapHetHang: number;
  soNgaySapHetHan: number;
  soLoSapHetHan: number;
  vacXin: TonKhoVacXin[];
}

export const STATISTICS_MESSAGES = {
  lowStockMin: "Ngưỡng sắp hết hàng phải từ 1",
  lowStockMax: "Ngưỡng sắp hết hàng quá lớn",
  expiryDaysMin: "Số ngày sắp hết hạn phải từ 1",
  expiryDaysMax: "Số ngày sắp hết hạn tối đa 365",
};

export function formatPeriod(ky: string, by: KyThongKe, short = false) {
  if (by === "NAM") return ky;
  if (by === "THANG") return short ? `T${Number(ky.slice(5, 7))}` : `Tháng ${Number(ky.slice(5, 7))}/${ky.slice(0, 4)}`;
  return short ? `${ky.slice(8, 10)}/${ky.slice(5, 7)}` : `${ky.slice(8, 10)}/${ky.slice(5, 7)}/${ky.slice(0, 4)}`;
}
