import type {
  ApiErrorResponse,
  ChangePasswordRequest,
  ExportStockRequest,
  ImportStockRequest,
  KhoVacXinRequest,
  KhoVacXinResponse,
  PhieuNhapXuatKhoResponse,
  CreateEmployeeRequest,
  NhanVienRequest,
  NhanVienResponse,
  LichTiemChungRequest,
  LichTiemChungResponse,
  NguoiDungRequest,
  NguoiDungResponse,
  TaiKhoanChiTietResponse,
  ForgotPasswordRequest,
  MessageResponse,
  RegisterRequest,
  ResetPasswordRequest,
  TaiKhoanResponse,
} from "./types";
import { mockEmployees, mockRoles, mockSchedules, mockStaffDetail, mockVaccines } from "./mock-data";
import { nowIsoDateTime } from "./validation";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiErrorResponse };

const takenUsernames = ["admin", "nv.lan", "nv.minh", "nv.tuan", "nv.hoa", "an.nguyen"];
const takenEmails = ["admin@tiemchung.local"];
const takenPhones = ["0901234567"];

function conflict(message: string, path: string): ApiResult<never> {
  return {
    ok: false,
    error: { timestamp: new Date().toISOString(), status: 409, error: "Conflict", message, path },
  };
}

export async function mockRegister(request: RegisterRequest): Promise<ApiResult<TaiKhoanResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const path = "/api/v1/auth/register";
  if (takenUsernames.includes(request.tenDangNhap.toLowerCase())) return conflict("Tên đăng nhập đã tồn tại", path);
  if (takenEmails.includes(request.email.toLowerCase())) return conflict("Email đã được sử dụng", path);
  if (request.soDienThoai && takenPhones.includes(request.soDienThoai))
    return conflict("Số điện thoại đã được sử dụng", path);

  return {
    ok: true,
    data: {
      maTaiKhoan: 100,
      tenDangNhap: request.tenDangNhap,
      email: request.email,
      maVaiTro: 6,
      tenVaiTro: "NGUOI_DUNG",
      trangThai: "HOAT_DONG",
    },
  };
}

export const INVALID_RESET_TOKEN = "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn";

export async function mockForgotPassword(request: ForgotPasswordRequest): Promise<ApiResult<MessageResponse>> {
  void request;
  await new Promise((resolve) => setTimeout(resolve, 800));
  return {
    ok: true,
    data: {
      message: "Nếu email đã được đăng ký, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu. Vui lòng kiểm tra hộp thư.",
    },
  };
}

export async function mockResetPassword(request: ResetPasswordRequest): Promise<ApiResult<MessageResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (request.token === "expired") {
    return {
      ok: false,
      error: {
        timestamp: new Date().toISOString(),
        status: 400,
        error: "Bad Request",
        message: INVALID_RESET_TOKEN,
        path: "/api/v1/auth/reset-password",
      },
    };
  }
  return { ok: true, data: { message: "Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới." } };
}

function badRequest(message: string, path: string): ApiResult<never> {
  return {
    ok: false,
    error: { timestamp: new Date().toISOString(), status: 400, error: "Bad Request", message, path },
  };
}

export async function mockUpdateMyProfile(
  account: TaiKhoanChiTietResponse,
  request: NguoiDungRequest,
): Promise<ApiResult<NguoiDungResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return {
    ok: true,
    data: {
      maNguoiDung: account.maNguoiDung ?? 0,
      maTaiKhoan: account.maTaiKhoan,
      tenDangNhap: account.tenDangNhap,
      email: account.email,
      ...request,
    },
  };
}

export const MOCK_CURRENT_PASSWORD = "123456";

export async function mockChangePassword(request: ChangePasswordRequest): Promise<ApiResult<MessageResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  const path = "/api/v1/auth/change-password";
  if (request.matKhauHienTai !== MOCK_CURRENT_PASSWORD) return badRequest("Mật khẩu hiện tại không đúng", path);
  if (request.matKhauMoi === request.matKhauHienTai)
    return badRequest("Mật khẩu mới phải khác mật khẩu hiện tại", path);
  if (request.matKhauMoi !== request.xacNhanMatKhauMoi) return badRequest("Mật khẩu xác nhận không khớp", path);
  return { ok: true, data: { message: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại trên các thiết bị khác." } };
}


export async function mockSaveSchedule(
  request: LichTiemChungRequest,
  existing: LichTiemChungResponse | null,
): Promise<ApiResult<LichTiemChungResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  const path = existing ? `/api/v1/vaccination-schedules/${existing.maLichTiem}` : "/api/v1/vaccination-schedules";
  const time = request.thoiGianTiem.slice(0, 16);
  const duplicate = mockSchedules.find(
    (s) =>
      s.maLichTiem !== existing?.maLichTiem &&
      s.maVacXin === request.maVacXin &&
      s.diaDiem.trim().toLowerCase() === request.diaDiem.trim().toLowerCase() &&
      s.thoiGianTiem.slice(0, 16) === time,
  );
  if (duplicate)
    return conflict(
      `Đã có lịch tiêm vắc xin này tại địa điểm và thời gian này (mã lịch ${duplicate.maLichTiem})`,
      path,
    );
  if (existing && request.soLuongDuKien < existing.soChoDaDangKy)
    return conflict(
      `Số lượng dự kiến không được nhỏ hơn số chỗ đã đăng ký (${existing.soChoDaDangKy})`,
      path,
    );

  const vaccine = mockVaccines.find((v) => v.maVacXin === request.maVacXin);
  const staff = mockEmployees.find((e) => e.maNhanVien === request.maNhanVien);
  const registered = existing?.soChoDaDangKy ?? 0;
  return {
    ok: true,
    data: {
      maLichTiem: existing?.maLichTiem ?? 107,
      thoiGianTiem: request.thoiGianTiem,
      diaDiem: request.diaDiem,
      maVacXin: request.maVacXin,
      tenVacXin: vaccine?.tenVacXin ?? "",
      loaiVacXin: vaccine?.loaiVacXin ?? null,
      phongTriBenh: vaccine?.phongTriBenh ?? null,
      giaBan: vaccine?.giaBan ?? null,
      doTuoiKhuyenNghi: request.doTuoiKhuyenNghi,
      soLuongDuKien: request.soLuongDuKien,
      soChoDaDangKy: registered,
      soChoConLai: request.soLuongDuKien - registered,
      maNhanVien: staff?.maNhanVien ?? null,
      tenNhanVien: staff?.hoTen ?? null,
      ghiChu: request.ghiChu,
    },
  };
}

export async function mockDeleteSchedule(schedule: LichTiemChungResponse): Promise<ApiResult<null>> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const path = `/api/v1/vaccination-schedules/${schedule.maLichTiem}`;
  if (schedule.soChoDaDangKy > 0)
    return conflict(
      `Lịch tiêm còn ${schedule.soChoDaDangKy} chỗ đã đăng ký, hãy hủy các đăng ký trước khi xóa`,
      path,
    );
  return { ok: true, data: null };
}

export async function mockCreateEmployee(request: CreateEmployeeRequest): Promise<ApiResult<NhanVienResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const path = "/api/v1/employees";
  const username = request.tenDangNhap.toLowerCase();
  const usernames = [...takenUsernames, ...mockEmployees.map((e) => e.tenDangNhap?.toLowerCase())];
  if (usernames.includes(username)) return conflict("Tên đăng nhập đã tồn tại", path);
  const emails = [...takenEmails, ...mockEmployees.map((e) => e.email?.toLowerCase())];
  if (request.email && emails.includes(request.email.toLowerCase())) return conflict("Email đã được sử dụng", path);
  const role = mockRoles.find((r) => r.maVaiTro === request.maVaiTro);
  return {
    ok: true,
    data: {
      maNhanVien: 9,
      maTaiKhoan: 109,
      tenDangNhap: request.tenDangNhap,
      email: request.email,
      maVaiTro: request.maVaiTro,
      tenVaiTro: role?.tenVaiTro ?? null,
      trangThai: "HOAT_DONG",
      hoTen: request.hoTen,
      cmnd: request.cmnd,
      diaChi: request.diaChi,
      moTa: request.moTa,
    },
  };
}

export async function mockUpdateEmployee(
  employee: NhanVienResponse,
  request: NhanVienRequest,
): Promise<ApiResult<NhanVienResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  const path = `/api/v1/employees/${employee.maNhanVien}`;
  const duplicate = mockEmployees.some((e) => e.maNhanVien !== employee.maNhanVien && e.cmnd === request.cmnd);
  if (duplicate) return conflict("CMND/CCCD đã được sử dụng", path);
  return { ok: true, data: { ...employee, ...request } };
}

export async function mockDeleteEmployee(employee: NhanVienResponse): Promise<ApiResult<null>> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (employee.maNhanVien === mockStaffDetail.maNhanVien)
    return badRequest("Không thể xóa hồ sơ nhân viên của chính mình", `/api/v1/employees/${employee.maNhanVien}`);
  return { ok: true, data: null };
}

export interface StockResult {
  receipt: PhieuNhapXuatKhoResponse;
  lot: KhoVacXinResponse;
}

let nextReceiptId = 319;
let nextLotId = 18;

export async function mockImportStock(
  request: ImportStockRequest,
  idempotencyKey: string,
  lots: KhoVacXinResponse[],
): Promise<ApiResult<StockResult>> {
  void idempotencyKey;
  await new Promise((resolve) => setTimeout(resolve, 700));
  const path = "/api/v1/stock-receipts/import";
  const existing = lots.find(
    (l) => l.maVacXin === request.maVacXin && l.soLo.toLowerCase() === request.soLo.toLowerCase(),
  );
  if (existing && existing.hanSuDung !== request.hanSuDung)
    return conflict(
      `Lô ${existing.soLo} đã có trong kho với hạn sử dụng ${existing.hanSuDung}, không khớp với hạn sử dụng nhập vào`,
      path,
    );
  const vaccine = mockVaccines.find((v) => v.maVacXin === request.maVacXin);
  const lot: KhoVacXinResponse = existing
    ? { ...existing, soLuongTon: existing.soLuongTon + request.soLuong, tinhTrang: "CON_HANG" }
    : {
        maLoKho: nextLotId++,
        maVacXin: request.maVacXin,
        tenVacXin: vaccine?.tenVacXin ?? "",
        loaiVacXin: vaccine?.loaiVacXin ?? null,
        nuocSanXuat: vaccine?.nuocSanXuat ?? null,
        doTuoiTiemChung: vaccine?.doTuoiTiemChung ?? null,
        soLo: request.soLo,
        ngayNhan: request.ngayNhan,
        hanSuDung: request.hanSuDung,
        soLuongTon: request.soLuong,
        tinhTrang: "CON_HANG",
      };
  return {
    ok: true,
    data: {
      lot,
      receipt: {
        maPhieuKho: nextReceiptId++,
        loaiPhieu: "NHAP",
        ngayThucHien: `${nowIsoDateTime()}:00`,
        soLuong: request.soLuong,
        donGiaNhap: request.donGiaNhap,
        thanhTien: request.donGiaNhap * request.soLuong,
        maLoKho: lot.maLoKho,
        soLo: lot.soLo,
        maVacXin: lot.maVacXin,
        tenVacXin: lot.tenVacXin,
        soLuongTonHienTai: lot.soLuongTon,
        maNhanVien: mockStaffDetail.maNhanVien,
        tenNhanVien: mockStaffDetail.hoTen,
      },
    },
  };
}

export async function mockExportStock(
  request: ExportStockRequest,
  idempotencyKey: string,
  lots: KhoVacXinResponse[],
): Promise<ApiResult<StockResult>> {
  void idempotencyKey;
  await new Promise((resolve) => setTimeout(resolve, 700));
  const path = "/api/v1/stock-receipts/export";
  const existing = lots.find((l) => l.maLoKho === request.maLoKho);
  if (!existing) return conflict("Không tìm thấy lô vắc xin", path);
  if (existing.tinhTrang === "HET_HAN") return conflict(`Lô ${existing.soLo} đã hết hạn sử dụng`, path);
  if (request.soLuong > existing.soLuongTon)
    return conflict(`Số lượng vắc xin trong lô không đủ (còn ${existing.soLuongTon})`, path);
  const remaining = existing.soLuongTon - request.soLuong;
  const lot: KhoVacXinResponse = { ...existing, soLuongTon: remaining, tinhTrang: remaining > 0 ? "CON_HANG" : "HET_HANG" };
  return {
    ok: true,
    data: {
      lot,
      receipt: {
        maPhieuKho: nextReceiptId++,
        loaiPhieu: "XUAT",
        ngayThucHien: `${nowIsoDateTime()}:00`,
        soLuong: request.soLuong,
        donGiaNhap: null,
        thanhTien: null,
        maLoKho: lot.maLoKho,
        soLo: lot.soLo,
        maVacXin: lot.maVacXin,
        tenVacXin: lot.tenVacXin,
        soLuongTonHienTai: lot.soLuongTon,
        maNhanVien: mockStaffDetail.maNhanVien,
        tenNhanVien: mockStaffDetail.hoTen,
      },
    },
  };
}

export async function mockUpdateLot(
  lot: KhoVacXinResponse,
  request: KhoVacXinRequest,
  lots: KhoVacXinResponse[],
): Promise<ApiResult<KhoVacXinResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  const path = `/api/v1/inventory-lots/${lot.maLoKho}`;
  const soLo = request.soLo.trim();
  const duplicate = lots.some(
    (l) => l.maLoKho !== lot.maLoKho && l.maVacXin === lot.maVacXin && l.soLo.toLowerCase() === soLo.toLowerCase(),
  );
  if (duplicate) return conflict(`Vắc xin này đã có lô số ${soLo} trong kho`, path);
  const expired = request.hanSuDung < nowIsoDateTime().slice(0, 10);
  return {
    ok: true,
    data: {
      ...lot,
      soLo,
      ngayNhan: request.ngayNhan,
      hanSuDung: request.hanSuDung,
      tinhTrang: expired ? "HET_HAN" : lot.soLuongTon > 0 ? "CON_HANG" : "HET_HANG",
    },
  };
}

export async function mockDeleteLot(lot: KhoVacXinResponse): Promise<ApiResult<null>> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (lot.soLuongTon > 0)
    return conflict(
      `Lô còn ${lot.soLuongTon} liều trong kho, hãy xuất hết trước khi xóa`,
      `/api/v1/inventory-lots/${lot.maLoKho}`,
    );
  return { ok: true, data: null };
}
