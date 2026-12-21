import type { ApiResult } from "./mock-api";
import { mockLots, mockPendingRegistrations, mockSchedules, mockVaccines } from "./mock-data";
import { mockPatients } from "./mock-medical";
import type { DangKyTiemResponse, KhoVacXinResponse, LichTiemChungResponse, TrangThaiDangKy } from "./types";
import { nowIsoDateTime } from "./validation";

export interface DangKyTiemRequest {
  maNguoiDung: number | null;
  maVacXin: number;
  maLichTiem: number | null;
  soLuong: number;
}

export interface RescheduleRegistrationRequest {
  maLichTiem: number;
}

export interface CompleteRegistrationRequest {
  maLoKho: number | null;
  lieuLuong: string | null;
  phanUngSauTiem: string | null;
  thoiGianTiemTiepTheo: string | null;
}

export const ACTIVE_STATUSES: TrangThaiDangKy[] = ["CHO_XAC_NHAN", "DA_XAC_NHAN"];

export function isActive(registration: DangKyTiemResponse) {
  return ACTIVE_STATUSES.includes(registration.trangThai);
}

function registration(
  maDangKy: number,
  trangThai: TrangThaiDangKy,
  ngayDangKy: string,
  maNguoiDung: number,
  maVacXin: number,
  schedule: Pick<LichTiemChungResponse, "maLichTiem" | "thoiGianTiem" | "diaDiem"> | null,
  soLuong = 1,
): DangKyTiemResponse {
  const p = mockPatients.find((x) => x.maNguoiDung === maNguoiDung)!;
  const v = mockVaccines.find((x) => x.maVacXin === maVacXin)!;
  return {
    maDangKy,
    trangThai,
    ngayDangKy,
    soLuong,
    maNguoiDung,
    tenNguoiDung: p.hoTen,
    soDienThoai: p.soDienThoai,
    maVacXin,
    tenVacXin: v.tenVacXin,
    giaBan: v.giaBan,
    thanhTien: v.giaBan != null ? v.giaBan * soLuong : null,
    maLichTiem: schedule?.maLichTiem ?? null,
    thoiGianTiem: schedule?.thoiGianTiem ?? null,
    diaDiem: schedule?.diaDiem ?? null,
  };
}

const pastSession = { maLichTiem: 97, thoiGianTiem: "2026-12-20T08:00:00", diaDiem: "Phòng tiêm số 2 – Tầng 2" };
const finishedSession = { maLichTiem: 95, thoiGianTiem: "2026-12-15T09:00:00", diaDiem: "Phòng tiêm số 2 – Tầng 2" };
const schedule101 = mockSchedules.find((s) => s.maLichTiem === 101)!;

export const mockRegistrations: DangKyTiemResponse[] = [
  registration(2042, "CHO_XAC_NHAN", "2026-12-21T08:05:00", 58, 27, null),
  ...mockPendingRegistrations,
  registration(2030, "DA_XAC_NHAN", "2026-12-18T10:05:00", 61, 3, schedule101),
  registration(2029, "DA_XAC_NHAN", "2026-12-17T16:40:00", 61, 23, pastSession),
  registration(2027, "DA_XAC_NHAN", "2026-12-17T15:30:00", 58, 3, schedule101),
  registration(2025, "DA_TIEM", "2026-12-12T11:20:00", 22, 11, finishedSession),
  registration(2022, "DA_HUY", "2026-12-10T09:45:00", 44, 7, null),
  registration(2019, "DA_TIEM", "2026-12-08T10:00:00", 15, 3, {
    maLichTiem: 93,
    thoiGianTiem: "2026-12-12T08:30:00",
    diaDiem: "Phòng tiêm số 1 – Tầng 2",
  }),
  registration(2016, "DA_HUY", "2026-12-01T14:20:00", 15, 19, null),
].sort((a, b) => b.ngayDangKy.localeCompare(a.ngayDangKy));

export function usableLotsFor(reg: DangKyTiemResponse, lots: KhoVacXinResponse[] = mockLots) {
  return lots
    .filter((l) => l.maVacXin === reg.maVacXin && l.tinhTrang === "CON_HANG")
    .sort((a, b) => a.hanSuDung.localeCompare(b.hanSuDung));
}

export function upcomingSchedulesFor(maVacXin: number, now: string | undefined) {
  return mockSchedules
    .filter((s) => s.maVacXin === maVacXin && (!now || s.thoiGianTiem.slice(0, 16) > now))
    .sort((a, b) => a.thoiGianTiem.localeCompare(b.thoiGianTiem));
}

const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));

function fail(status: number, message: string, path: string): ApiResult<never> {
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

const path = (id: number, action: string) => `/api/v1/registrations/${id}/${action}`;

export async function mockConfirmRegistration(reg: DangKyTiemResponse): Promise<ApiResult<DangKyTiemResponse>> {
  await wait();
  if (reg.trangThai !== "CHO_XAC_NHAN")
    return fail(409, "Chỉ xác nhận được đăng ký đang chờ xác nhận", path(reg.maDangKy, "confirm"));
  return { ok: true, data: { ...reg, trangThai: "DA_XAC_NHAN" } };
}

export async function mockCancelRegistration(reg: DangKyTiemResponse): Promise<ApiResult<DangKyTiemResponse>> {
  await wait();
  if (!isActive(reg))
    return fail(409, "Chỉ hủy được đăng ký đang chờ xác nhận hoặc đã xác nhận", path(reg.maDangKy, "cancel"));
  return { ok: true, data: { ...reg, trangThai: "DA_HUY" } };
}

export async function mockRescheduleRegistration(
  reg: DangKyTiemResponse,
  request: RescheduleRegistrationRequest,
): Promise<ApiResult<DangKyTiemResponse>> {
  await wait();
  const p = path(reg.maDangKy, "reschedule");
  if (!isActive(reg)) return fail(409, "Chỉ đổi lịch được đăng ký đang chờ xác nhận hoặc đã xác nhận", p);
  if (reg.maLichTiem === request.maLichTiem) return fail(409, "Đăng ký đã ở lịch tiêm này", p);
  const schedule = mockSchedules.find((s) => s.maLichTiem === request.maLichTiem);
  if (!schedule) return fail(404, "Không tìm thấy lịch tiêm", p);
  if (schedule.maVacXin !== reg.maVacXin) return fail(400, "Lịch tiêm này không dùng vắc xin đã chọn", p);
  if ((schedule.soChoConLai ?? 0) < reg.soLuong) return fail(409, `Lịch tiêm chỉ còn ${schedule.soChoConLai ?? 0} chỗ`, p);
  return {
    ok: true,
    data: {
      ...reg,
      trangThai: "CHO_XAC_NHAN",
      maLichTiem: schedule.maLichTiem,
      thoiGianTiem: schedule.thoiGianTiem,
      diaDiem: schedule.diaDiem,
    },
  };
}

export async function mockMarkNoShow(reg: DangKyTiemResponse): Promise<ApiResult<DangKyTiemResponse>> {
  await wait();
  const p = path(reg.maDangKy, "no-show");
  if (!isActive(reg)) return fail(409, "Chỉ đánh dấu vắng mặt được đăng ký đang chờ xác nhận hoặc đã xác nhận", p);
  if (!reg.thoiGianTiem) return fail(409, "Đăng ký chưa chọn đợt tiêm, không thể đánh dấu vắng mặt", p);
  if (reg.thoiGianTiem.slice(0, 16) > nowIsoDateTime()) return fail(409, "Đợt tiêm chưa diễn ra, chưa thể đánh dấu vắng mặt", p);
  return { ok: true, data: { ...reg, trangThai: "VANG_MAT" } };
}

export async function mockCompleteRegistration(
  reg: DangKyTiemResponse,
  request: CompleteRegistrationRequest,
): Promise<ApiResult<DangKyTiemResponse>> {
  await wait(800);
  const p = path(reg.maDangKy, "complete");
  if (!isActive(reg)) return fail(409, "Đăng ký đã tiêm hoặc đã bị hủy", p);
  const lots = usableLotsFor(reg);
  if (!request.maLoKho && lots.length > 1)
    return fail(400, `Vắc xin ${reg.tenVacXin} đang có nhiều lô còn hạn, vui lòng chọn lô đã dùng (maLoKho)`, p);
  const lot = request.maLoKho ? lots.find((l) => l.maLoKho === request.maLoKho) : lots[0];
  if (!lot) return fail(409, `Không còn lô ${reg.tenVacXin} nào còn hạn đủ ${reg.soLuong} liều`, p);
  if (lot.soLuongTon < reg.soLuong) return fail(409, `Số lượng vắc xin trong lô không đủ (còn ${lot.soLuongTon})`, p);
  return { ok: true, data: { ...reg, trangThai: "DA_TIEM" } };
}

let nextRegistrationId = 2043;

/**
 * Nhân viên đăng ký hộ gửi kèm maNguoiDung; khách tự đăng ký thì bỏ trống và backend lấy khách theo
 * tài khoản đăng nhập (ở đây truyền selfCustomerId thay cho JWT).
 */
export async function mockCreateRegistration(
  request: DangKyTiemRequest,
  existing: DangKyTiemResponse[],
  selfCustomerId?: number,
): Promise<ApiResult<DangKyTiemResponse>> {
  await wait(800);
  const p = "/api/v1/registrations";
  const customerId = selfCustomerId ?? request.maNguoiDung;
  if (!customerId) return fail(400, "Nhân viên đăng ký hộ phải chọn khách hàng (maNguoiDung)", p);
  const duplicate = existing.find(
    (r) => r.maNguoiDung === customerId && r.maVacXin === request.maVacXin && isActive(r),
  );
  if (duplicate) return fail(409, "Khách hàng đã có đăng ký đang chờ tiêm vắc xin này", p);
  const schedule = request.maLichTiem ? mockSchedules.find((s) => s.maLichTiem === request.maLichTiem) : null;
  if (schedule && schedule.thoiGianTiem.slice(0, 16) <= nowIsoDateTime())
    return fail(409, "Lịch tiêm đã diễn ra, không thể đăng ký", p);
  if (schedule && (schedule.soChoConLai ?? 0) < request.soLuong)
    return fail(409, `Lịch tiêm chỉ còn ${schedule.soChoConLai ?? 0} chỗ`, p);
  return {
    ok: true,
    data: registration(
      nextRegistrationId++,
      "CHO_XAC_NHAN",
      `${nowIsoDateTime()}:00`,
      customerId,
      request.maVacXin,
      schedule ?? null,
      request.soLuong,
    ),
  };
}
