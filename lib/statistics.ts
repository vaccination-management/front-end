import { mockLots, mockVaccines } from "./mock-data";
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

export const MAX_PERIODS = 400;

export const STATISTICS_MESSAGES = {
  rangeOrder: "Từ ngày phải trước hoặc bằng đến ngày",
  tooManyPeriods: `Khoảng thời gian quá dài (tối đa ${MAX_PERIODS} kỳ), hãy thu hẹp khoảng ngày hoặc nhóm theo tháng/năm`,
  lowStockMin: "Ngưỡng sắp hết hàng phải từ 1",
  lowStockMax: "Ngưỡng sắp hết hàng quá lớn",
  expiryDaysMin: "Số ngày sắp hết hạn phải từ 1",
  expiryDaysMax: "Số ngày sắp hết hạn tối đa 365",
};

const DAY_MS = 86_400_000;
const toTime = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
const toIso = (time: number) => new Date(time).toISOString().slice(0, 10);
const addDays = (iso: string, days: number) => toIso(toTime(iso) + days * DAY_MS);

function periodStart(day: string, by: KyThongKe) {
  return by === "NGAY" ? day : by === "THANG" ? `${day.slice(0, 7)}-01` : `${day.slice(0, 4)}-01-01`;
}

function periodEnd(start: string, by: KyThongKe) {
  if (by === "NGAY") return start;
  if (by === "NAM") return `${start.slice(0, 4)}-12-31`;
  const year = Number(start.slice(0, 4));
  const month = Number(start.slice(5, 7));
  return toIso(Date.UTC(year, month, 0));
}

function periodKey(start: string, by: KyThongKe) {
  return by === "NGAY" ? start : by === "THANG" ? start.slice(0, 7) : start.slice(0, 4);
}

export interface Period {
  ky: string;
  tuNgay: string;
  denNgay: string;
  days: string[];
}

export type PeriodResult = { ok: true; periods: Period[] } | { ok: false; message: string };

export function buildPeriods(tuNgay: string, denNgay: string, by: KyThongKe): PeriodResult {
  if (tuNgay > denNgay) return { ok: false, message: STATISTICS_MESSAGES.rangeOrder };
  const periods: Period[] = [];
  const last = periodStart(denNgay, by);
  for (let start = periodStart(tuNgay, by); start <= last; start = addDays(periodEnd(start, by), 1)) {
    if (periods.length === MAX_PERIODS) return { ok: false, message: STATISTICS_MESSAGES.tooManyPeriods };
    const from = start < tuNgay ? tuNgay : start;
    const end = periodEnd(start, by);
    const to = end > denNgay ? denNgay : end;
    const days: string[] = [];
    for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
    periods.push({ ky: periodKey(start, by), tuNgay: from, denNgay: to, days });
  }
  return { ok: true, periods };
}

export function formatPeriod(ky: string, by: KyThongKe, short = false) {
  if (by === "NAM") return ky;
  if (by === "THANG") return short ? `T${Number(ky.slice(5, 7))}` : `Tháng ${Number(ky.slice(5, 7))}/${ky.slice(0, 4)}`;
  return short ? `${ky.slice(8, 10)}/${ky.slice(5, 7)}` : `${ky.slice(8, 10)}/${ky.slice(5, 7)}/${ky.slice(0, 4)}`;
}

function noise(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10_000) / 10_000;
}

const weekday = (iso: string) => new Date(toTime(iso)).getUTCDay();
const dayFactor = (iso: string) => (weekday(iso) === 0 ? 0.55 : weekday(iso) === 6 ? 1.25 : 1);

function dailyRevenue(day: string, today: string) {
  if (day > today) return { revenue: 0, cost: 0, count: 0 };
  const revenue = Math.round(((9 + noise(`rev${day}`) * 24) * dayFactor(day) * 1_000_000) / 1000) * 1000;
  const cost = noise(`cost${day}`) > 0.84 ? Math.round((25 + noise(`amt${day}`) * 70) * 10) * 100_000 : 0;
  return { revenue, cost, count: Math.max(1, Math.round(revenue / 620_000)) };
}

const dailyShots = (day: string, today: string) =>
  day > today ? 0 : Math.round((14 + noise(`shot${day}`) * 38) * dayFactor(day));

const vaccineWeights: Record<number, number> = { 3: 0.3, 7: 0.13, 11: 0.17, 15: 0.12, 19: 0.06, 23: 0.1, 27: 0.08, 31: 0.04 };

export function computeRevenue(periods: Period[], by: KyThongKe, today: string): ThongKeDoanhThuResponse {
  const theoKy = periods.map((p) => {
    const rows = p.days.map((d) => dailyRevenue(d, today));
    const doanhThu = rows.reduce((s, r) => s + r.revenue, 0);
    const chiPhi = rows.reduce((s, r) => s + r.cost, 0);
    return {
      ky: p.ky,
      tuNgay: p.tuNgay,
      denNgay: p.denNgay,
      doanhThu,
      chiPhi,
      chenhLech: doanhThu - chiPhi,
      soGiaoDich: rows.reduce((s, r) => s + r.count, 0),
    };
  });
  const tongDoanhThu = theoKy.reduce((s, k) => s + k.doanhThu, 0);
  const tongChiPhi = theoKy.reduce((s, k) => s + k.chiPhi, 0);
  const theoVacXin = mockVaccines
    .filter((v) => v.giaBan)
    .map((v) => {
      const soLuong = Math.round((tongDoanhThu * (vaccineWeights[v.maVacXin] ?? 0.05)) / v.giaBan!);
      return { maVacXin: v.maVacXin, tenVacXin: v.tenVacXin, soLuong, doanhThu: soLuong * v.giaBan! };
    })
    .filter((v) => v.soLuong > 0)
    .sort((a, b) => b.doanhThu - a.doanhThu);
  return {
    tuNgay: periods[0]?.tuNgay ?? "",
    denNgay: periods.at(-1)?.denNgay ?? "",
    nhomTheo: by,
    tongDoanhThu,
    tongChiPhi,
    chenhLech: tongDoanhThu - tongChiPhi,
    soGiaoDich: theoKy.reduce((s, k) => s + k.soGiaoDich, 0),
    theoKy,
    theoVacXin,
  };
}

export function computeVaccinations(periods: Period[], by: KyThongKe, today: string): ThongKeTiemChungResponse {
  const theoKy = periods.map((p) => ({
    ky: p.ky,
    tuNgay: p.tuNgay,
    denNgay: p.denNgay,
    soMuiTiem: p.days.reduce((s, d) => s + dailyShots(d, today), 0),
  }));
  const tongMuiTiem = theoKy.reduce((s, k) => s + k.soMuiTiem, 0);
  const theoVacXin = mockVaccines
    .map((v) => ({
      maVacXin: v.maVacXin,
      tenVacXin: v.tenVacXin,
      soMuiTiem: Math.round(tongMuiTiem * (vaccineWeights[v.maVacXin] ?? 0.05)),
    }))
    .filter((v) => v.soMuiTiem > 0)
    .sort((a, b) => b.soMuiTiem - a.soMuiTiem);
  const registered = Math.round(tongMuiTiem * 1.12);
  return {
    tuNgay: periods[0]?.tuNgay ?? "",
    denNgay: periods.at(-1)?.denNgay ?? "",
    nhomTheo: by,
    tongMuiTiem,
    soNguoiDuocTiem: Math.round(tongMuiTiem * 0.86),
    soPhanHoiSauTiem: Math.round(tongMuiTiem * 0.011),
    theoKy,
    theoVacXin,
    dangKyTheoTrangThai: [
      { trangThai: "DA_TIEM", soLuong: Math.round(registered * 0.82) },
      { trangThai: "DA_XAC_NHAN", soLuong: Math.round(registered * 0.07) },
      { trangThai: "CHO_XAC_NHAN", soLuong: Math.round(registered * 0.03) },
      { trangThai: "DA_HUY", soLuong: Math.round(registered * 0.05) },
      { trangThai: "VANG_MAT", soLuong: Math.round(registered * 0.03) },
    ],
  };
}

export function computeInventory(
  tuNgay: string,
  denNgay: string,
  nguongSapHet: number,
  soNgaySapHetHan: number,
  today: string,
): ThongKeTonKhoResponse {
  const days = Math.max(1, Math.round((toTime(denNgay) - toTime(tuNgay)) / DAY_MS) + 1);
  const expiryLimit = addDays(today, soNgaySapHetHan);
  const usable = mockLots.filter((l) => l.hanSuDung >= today);
  const vacXin = mockVaccines.map((v): TonKhoVacXin => {
    const lots = mockLots.filter((l) => l.maVacXin === v.maVacXin);
    const ok = lots.filter((l) => l.hanSuDung >= today);
    const tonKhaDung = ok.reduce((s, l) => s + l.soLuongTon, 0);
    const withStock = ok.filter((l) => l.soLuongTon > 0);
    const xuat = Math.round(days * (vaccineWeights[v.maVacXin] ?? 0.03) * 30 * (0.8 + noise(`x${v.maVacXin}`) * 0.4));
    const nhap = noise(`n${v.maVacXin}${tuNgay}`) > 0.4 ? Math.round(xuat * (1 + noise(`r${v.maVacXin}`))) : 0;
    return {
      maVacXin: v.maVacXin,
      tenVacXin: v.tenVacXin,
      donViTinh: v.donViTinh,
      tonKhaDung,
      tonHetHan: lots.filter((l) => l.hanSuDung < today).reduce((s, l) => s + l.soLuongTon, 0),
      soLoKhaDung: withStock.length,
      hanSuDungGanNhat: withStock.map((l) => l.hanSuDung).sort()[0] ?? null,
      tinhTrang: tonKhaDung > 0 ? "CON_HANG" : "HET_HANG",
      soLuongNhap: lots.length ? nhap : 0,
      soLuongXuat: lots.length ? Math.min(xuat, tonKhaDung + nhap) : 0,
    };
  });
  return {
    tuNgay,
    denNgay,
    tongTonKhaDung: vacXin.reduce((s, v) => s + v.tonKhaDung, 0),
    tongTonHetHan: vacXin.reduce((s, v) => s + v.tonHetHan, 0),
    tongNhap: vacXin.reduce((s, v) => s + v.soLuongNhap, 0),
    tongXuat: vacXin.reduce((s, v) => s + v.soLuongXuat, 0),
    soVacXinHetHang: vacXin.filter((v) => v.tinhTrang === "HET_HANG").length,
    nguongSapHet,
    soLoSapHetHang: usable.filter((l) => l.soLuongTon >= 1 && l.soLuongTon <= nguongSapHet).length,
    soNgaySapHetHan,
    soLoSapHetHan: usable.filter((l) => l.soLuongTon > 0 && l.hanSuDung <= expiryLimit).length,
    vacXin,
  };
}
