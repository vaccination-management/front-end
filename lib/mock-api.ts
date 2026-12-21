import type {
  ApiErrorResponse,
  ChangePasswordRequest,
  CreateEmployeeRequest,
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
import { mockEmployees, mockRoles, mockSchedules, mockVaccines } from "./mock-data";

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
