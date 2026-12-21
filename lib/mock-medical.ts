import type { ApiResult } from "./mock-api";
import { mockStaffDetail, mockVaccinationHistory, mockVaccines } from "./mock-data";
import type {
  CreateMedicalRecordRequest,
  HoSoBenhAnRequest,
  HoSoBenhAnResponse,
  KeDonVacXinRequest,
  LichSuTiemKeDonRequest,
  LichSuTiemKeDonResponse,
  NguoiDungRequest,
  NguoiDungResponse,
} from "./types";
import { nowIsoDateTime } from "./validation";

export const mockPatients: NguoiDungResponse[] = [
  { maNguoiDung: 15, maTaiKhoan: 15, tenDangNhap: "an.nguyen", email: "an.nguyen@email.local", hoTen: "Nguyễn Văn An", ngaySinh: "1995-08-14", gioiTinh: "NAM", diaChi: "45 Lê Lợi, Phường Bến Nghé, TP. Hồ Chí Minh", soDienThoai: "0901234567", nguoiGiamHo: null },
  { maNguoiDung: 61, maTaiKhoan: null, tenDangNhap: null, email: null, hoTen: "Hoàng Gia Bảo", ngaySinh: "2021-03-02", gioiTinh: "NAM", diaChi: "12 Nguyễn Trãi, Quận 5, TP. Hồ Chí Minh", soDienThoai: "0938112233", nguoiGiamHo: "Hoàng Văn Phúc (bố)" },
  { maNguoiDung: 58, maTaiKhoan: 58, tenDangNhap: "ha.trinh", email: "ha.trinh@email.local", hoTen: "Trịnh Thu Hà", ngaySinh: "1960-11-20", gioiTinh: "NU", diaChi: "88 Võ Văn Tần, Quận 3, TP. Hồ Chí Minh", soDienThoai: "0909556677", nguoiGiamHo: null },
  { maNguoiDung: 44, maTaiKhoan: null, tenDangNhap: null, email: null, hoTen: "Lê Hoàng Yến", ngaySinh: "2025-09-30", gioiTinh: "NU", diaChi: "Hải Châu, Đà Nẵng", soDienThoai: "0987300118", nguoiGiamHo: "Lê Văn Tâm (bố)" },
  { maNguoiDung: 22, maTaiKhoan: 22, tenDangNhap: "ngoc.pham", email: "ngoc.pham@email.local", hoTen: "Phạm Thị Bích Ngọc", ngaySinh: "2001-04-12", gioiTinh: "NU", diaChi: "Quận Phú Nhuận, TP. Hồ Chí Minh", soDienThoai: "0912556210", nguoiGiamHo: null },
];

function recordOf(
  maHoSo: number,
  maNguoiDung: number,
  ngayLap: string,
  ghiChu: string | null,
  maNhanVien = 2,
  tenNhanVien = "Trần Thị Lan",
): HoSoBenhAnResponse {
  const p = mockPatients.find((x) => x.maNguoiDung === maNguoiDung)!;
  return {
    maHoSo,
    maNguoiDung,
    tenNguoiDung: p.hoTen,
    ngaySinh: p.ngaySinh,
    gioiTinh: p.gioiTinh,
    soDienThoai: p.soDienThoai,
    nguoiGiamHo: p.nguoiGiamHo,
    maNhanVien,
    tenNhanVien,
    ngayLap,
    ghiChu,
  };
}

export const mockMedicalRecords: HoSoBenhAnResponse[] = [
  recordOf(23, 22, "2026-06-20", null, 5, "Nguyễn Văn Minh"),
  recordOf(21, 44, "2025-12-02", "Sinh non 36 tuần, theo dõi sau tiêm kỹ"),
  recordOf(15, 58, "2025-10-11", "Tăng huyết áp, đang điều trị ổn định"),
  recordOf(12, 61, "2021-05-04", "Dị ứng nhẹ với đạm sữa bò", 5, "Nguyễn Văn Minh"),
  recordOf(8, 15, "2025-03-02", "Không có tiền sử dị ứng thuốc"),
];

export const mockPatientsWithoutRecord: NguoiDungResponse[] = [
  { maNguoiDung: 73, maTaiKhoan: null, tenDangNhap: null, email: null, hoTen: "Đặng Minh Khang", ngaySinh: "2024-07-18", gioiTinh: "NAM", diaChi: "Quận Tân Bình, TP. Hồ Chí Minh", soDienThoai: "0977123456", nguoiGiamHo: "Đặng Thị Mai (mẹ)" },
  { maNguoiDung: 70, maTaiKhoan: 70, tenDangNhap: "thu.vo", email: "thu.vo@email.local", hoTen: "Võ Anh Thư", ngaySinh: "1998-02-25", gioiTinh: "NU", diaChi: "Quận 7, TP. Hồ Chí Minh", soDienThoai: "0903667788", nguoiGiamHo: null },
];

function row(
  maChiTiet: number,
  maHoSo: number,
  maVacXin: number,
  loaiBanGhi: "TIEM" | "KE_DON",
  thoiGianTiem: string,
  thoiGianTiemTiepTheo: string | null,
  extra: Partial<LichSuTiemKeDonResponse> = {},
): LichSuTiemKeDonResponse {
  const v = mockVaccines.find((x) => x.maVacXin === maVacXin)!;
  return {
    maChiTiet,
    maHoSo,
    maNhanVien: 2,
    tenNhanVien: "Trần Thị Lan",
    maVacXin,
    tenVacXin: v.tenVacXin,
    maLoKho: null,
    soLo: null,
    loaiBanGhi,
    thoiGianTiem,
    diaDiem: loaiBanGhi === "TIEM" ? "Phòng tiêm số 1 – Tầng 2" : null,
    lieuLuong: v.hamLuong,
    phanUngSauTiem: null,
    thoiGianTiemTiepTheo,
    ...extra,
  };
}

export const mockRecordHistories: Record<number, LichSuTiemKeDonResponse[]> = {
  8: [...mockVaccinationHistory, row(58, 8, 15, "KE_DON", "2026-11-15T10:00:00", "2026-12-15T08:00:00")],
  12: [
    row(12, 12, 7, "TIEM", "2021-05-04T08:30:00", "2021-07-04T08:00:00", { lieuLuong: "0,5 ml – mũi 1", soLo: "HX2103", maLoKho: 2 }),
    row(14, 12, 7, "TIEM", "2021-07-05T09:00:00", "2021-09-05T08:00:00", { lieuLuong: "0,5 ml – mũi 2", soLo: "HX2105", maLoKho: 3 }),
    row(17, 12, 7, "TIEM", "2021-09-06T09:00:00", null, { lieuLuong: "0,5 ml – mũi 3", soLo: "HX2108", maLoKho: 4, phanUngSauTiem: "Sốt nhẹ 38°C trong 1 ngày" }),
    row(46, 12, 23, "KE_DON", "2026-09-10T10:00:00", "2027-01-10T08:00:00"),
  ],
  15: [
    row(40, 15, 3, "TIEM", "2025-10-11T08:15:00", "2026-10-11T08:00:00", { soLo: "VT2509", maLoKho: 10 }),
    row(52, 15, 19, "TIEM", "2026-03-20T14:00:00", null, { diaDiem: "Bệnh viện Chợ Rẫy (tiêm nơi khác)", tenNhanVien: null, maNhanVien: null }),
  ],
  21: [
    row(48, 21, 7, "TIEM", "2025-12-02T09:00:00", "2026-02-02T08:00:00", { lieuLuong: "0,5 ml – mũi 1", soLo: "HX2509", maLoKho: 11, phanUngSauTiem: "Quấy khóc, sưng nhẹ chỗ tiêm" }),
    row(49, 21, 7, "TIEM", "2026-02-03T09:00:00", null, { lieuLuong: "0,5 ml – mũi 2", soLo: "HX2509", maLoKho: 11 }),
    row(57, 21, 7, "KE_DON", "2026-02-03T09:30:00", "2026-12-28T08:00:00", { lieuLuong: "0,5 ml – mũi 3" }),
  ],
  23: [
    row(30, 23, 11, "TIEM", "2026-06-20T09:15:00", "2026-08-20T08:00:00", { lieuLuong: "0,5 ml – mũi 1", soLo: "GD9-2512", maLoKho: 7, tenNhanVien: "Nguyễn Văn Minh", maNhanVien: 5 }),
  ],
};

export interface PlannedDose {
  maChiTiet: number;
  maVacXin: number;
  tenVacXin: string;
  lieuLuong: string | null;
  loaiBanGhi: "TIEM" | "KE_DON";
  thoiGianTiemDuKien: string;
}

export function computeNextDoses(histories: LichSuTiemKeDonResponse[]): PlannedDose[] {
  const byVaccine = new Map<number, LichSuTiemKeDonResponse[]>();
  for (const h of histories) byVaccine.set(h.maVacXin, [...(byVaccine.get(h.maVacXin) ?? []), h]);
  const plans: PlannedDose[] = [];
  for (const rows of byVaccine.values()) {
    const planned = rows
      .filter((r) => r.thoiGianTiemTiepTheo)
      .sort((a, b) => b.thoiGianTiem.localeCompare(a.thoiGianTiem))[0];
    if (!planned) continue;
    const doneAfter = rows.some((r) => r.loaiBanGhi === "TIEM" && r.thoiGianTiem > planned.thoiGianTiem);
    if (doneAfter) continue;
    plans.push({
      maChiTiet: planned.maChiTiet,
      maVacXin: planned.maVacXin,
      tenVacXin: planned.tenVacXin,
      lieuLuong: planned.lieuLuong,
      loaiBanGhi: planned.loaiBanGhi,
      thoiGianTiemDuKien: planned.thoiGianTiemTiepTheo!,
    });
  }
  return plans.sort((a, b) => a.thoiGianTiemDuKien.localeCompare(b.thoiGianTiemDuKien));
}

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
let nextHistoryId = 60;

export async function mockUpdateMedicalRecord(
  record: HoSoBenhAnResponse,
  patientRequest: NguoiDungRequest,
  recordRequest: HoSoBenhAnRequest,
): Promise<ApiResult<{ record: HoSoBenhAnResponse; patient: NguoiDungResponse }>> {
  await wait();
  const patient = mockPatients.find((p) => p.maNguoiDung === record.maNguoiDung)!;
  const updatedPatient: NguoiDungResponse = { ...patient, ...patientRequest };
  return {
    ok: true,
    data: {
      patient: updatedPatient,
      record: {
        ...record,
        ...recordRequest,
        tenNguoiDung: updatedPatient.hoTen,
        ngaySinh: updatedPatient.ngaySinh,
        gioiTinh: updatedPatient.gioiTinh,
        soDienThoai: updatedPatient.soDienThoai,
        nguoiGiamHo: updatedPatient.nguoiGiamHo,
      },
    },
  };
}

function historyFrom(
  record: HoSoBenhAnResponse,
  loaiBanGhi: "TIEM" | "KE_DON",
  maVacXin: number,
  values: Partial<LichSuTiemKeDonResponse>,
): LichSuTiemKeDonResponse {
  const vaccine = mockVaccines.find((v) => v.maVacXin === maVacXin);
  return {
    maChiTiet: nextHistoryId++,
    maHoSo: record.maHoSo,
    maNhanVien: mockStaffDetail.maNhanVien,
    tenNhanVien: mockStaffDetail.hoTen,
    maVacXin,
    tenVacXin: vaccine?.tenVacXin ?? "",
    maLoKho: null,
    soLo: null,
    loaiBanGhi,
    thoiGianTiem: `${nowIsoDateTime()}:00`,
    diaDiem: null,
    lieuLuong: vaccine?.hamLuong ?? null,
    phanUngSauTiem: null,
    thoiGianTiemTiepTheo: null,
    ...values,
  };
}

export async function mockAddVaccinationHistory(
  record: HoSoBenhAnResponse,
  request: LichSuTiemKeDonRequest,
): Promise<ApiResult<LichSuTiemKeDonResponse>> {
  await wait();
  return {
    ok: true,
    data: historyFrom(record, "TIEM", request.maVacXin, {
      thoiGianTiem: request.thoiGianTiem,
      diaDiem: request.diaDiem,
      phanUngSauTiem: request.phanUngSauTiem,
      thoiGianTiemTiepTheo: request.thoiGianTiemTiepTheo,
      ...(request.lieuLuong ? { lieuLuong: request.lieuLuong } : {}),
    }),
  };
}

export async function mockPrescribeVaccine(
  record: HoSoBenhAnResponse,
  request: KeDonVacXinRequest,
): Promise<ApiResult<LichSuTiemKeDonResponse>> {
  await wait();
  return {
    ok: true,
    data: historyFrom(record, "KE_DON", request.maVacXin, {
      thoiGianTiemTiepTheo: request.thoiGianTiemTiepTheo,
      ...(request.lieuLuong ? { lieuLuong: request.lieuLuong } : {}),
    }),
  };
}

let nextRecordId = 24;

export async function mockCreateMedicalRecord(
  request: CreateMedicalRecordRequest,
  records: HoSoBenhAnResponse[],
): Promise<ApiResult<HoSoBenhAnResponse>> {
  await wait();
  const path = "/api/v1/medical-records";
  const patient = [...mockPatients, ...mockPatientsWithoutRecord].find((p) => p.maNguoiDung === request.maNguoiDung);
  if (!patient)
    return {
      ok: false,
      error: {
        timestamp: new Date().toISOString(),
        status: 404,
        error: "Not Found",
        message: `Không tìm thấy khách hàng với id ${request.maNguoiDung}`,
        path,
      },
    };
  if (records.some((r) => r.maNguoiDung === request.maNguoiDung))
    return {
      ok: false,
      error: {
        timestamp: new Date().toISOString(),
        status: 409,
        error: "Conflict",
        message: "Khách hàng đã có hồ sơ bệnh án",
        path,
      },
    };
  return {
    ok: true,
    data: {
      maHoSo: nextRecordId++,
      maNguoiDung: patient.maNguoiDung,
      tenNguoiDung: patient.hoTen,
      ngaySinh: patient.ngaySinh,
      gioiTinh: patient.gioiTinh,
      soDienThoai: patient.soDienThoai,
      nguoiGiamHo: patient.nguoiGiamHo,
      maNhanVien: mockStaffDetail.maNhanVien,
      tenNhanVien: mockStaffDetail.hoTen,
      ngayLap: request.ngayLap ?? nowIsoDateTime().slice(0, 10),
      ghiChu: request.ghiChu,
    },
  };
}

function historyConflict(message: string, path: string): ApiResult<never> {
  return {
    ok: false,
    error: { timestamp: new Date().toISOString(), status: 409, error: "Conflict", message, path },
  };
}

export async function mockUpdateVaccinationHistory(
  history: LichSuTiemKeDonResponse,
  request: LichSuTiemKeDonRequest,
): Promise<ApiResult<LichSuTiemKeDonResponse>> {
  await wait();
  const path = `/api/v1/vaccination-histories/${history.maChiTiet}`;
  if (history.maLoKho != null && request.maVacXin !== history.maVacXin)
    return historyConflict(`Mũi tiêm đã xuất từ lô ${history.soLo}, không thể đổi sang vắc xin khác`, path);
  const vaccine = mockVaccines.find((v) => v.maVacXin === request.maVacXin);
  return {
    ok: true,
    data: {
      ...history,
      maVacXin: request.maVacXin,
      tenVacXin: vaccine?.tenVacXin ?? history.tenVacXin,
      thoiGianTiem: request.thoiGianTiem,
      diaDiem: request.diaDiem,
      lieuLuong: request.lieuLuong ?? vaccine?.hamLuong ?? null,
      phanUngSauTiem: request.phanUngSauTiem,
      thoiGianTiemTiepTheo: request.thoiGianTiemTiepTheo,
    },
  };
}

export async function mockDeleteVaccinationHistory(history: LichSuTiemKeDonResponse): Promise<ApiResult<null>> {
  await wait(500);
  if (history.maLoKho != null)
    return historyConflict(
      `Mũi tiêm đã xuất kho từ lô ${history.soLo} nên không thể xóa; hãy sửa thông tin nếu ghi nhận sai`,
      `/api/v1/vaccination-histories/${history.maChiTiet}`,
    );
  return { ok: true, data: null };
}
