import type {
  ApiErrorResponse,
  ChangePasswordRequest,
  NguoiDungRequest,
  NguoiDungResponse,
  TaiKhoanChiTietResponse,
  ForgotPasswordRequest,
  MessageResponse,
  RegisterRequest,
  ResetPasswordRequest,
  TaiKhoanResponse,
} from "./types";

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
