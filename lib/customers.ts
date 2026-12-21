import type { ApiResult } from "./mock-api";
import { mockEmployees } from "./mock-data";
import { mockPatients } from "./mock-medical";
import type { NguoiDungRequest, NguoiDungResponse } from "./types";

export interface CreateCustomerAccountRequest {
  tenDangNhap: string;
  email: string;
}

export const CUSTOMER_MESSAGES = {
  duplicatePhone: "Số điện thoại đã được sử dụng",
  hasAccount: "Khách hàng đã có tài khoản",
  duplicateUsername: "Tên đăng nhập đã tồn tại",
  duplicateEmail: "Email đã được sử dụng",
};

const counterCustomers: NguoiDungResponse[] = [
  { maNguoiDung: 82, maTaiKhoan: null, tenDangNhap: null, email: null, hoTen: "Bùi Ngọc Hân", ngaySinh: "2019-05-09", gioiTinh: "NU", diaChi: "Quận Gò Vấp, TP. Hồ Chí Minh", soDienThoai: "0938456120", nguoiGiamHo: "Bùi Văn Lực (bố)" },
  { maNguoiDung: 80, maTaiKhoan: 80, tenDangNhap: "quang.ly", email: "quang.ly@email.local", hoTen: "Lý Minh Quang", ngaySinh: "1987-10-03", gioiTinh: "NAM", diaChi: "TP. Biên Hòa, Đồng Nai", soDienThoai: "0918223344", nguoiGiamHo: null },
];

export const mockCustomers: NguoiDungResponse[] = [...counterCustomers, ...mockPatients].sort(
  (a, b) => b.maNguoiDung - a.maNguoiDung,
);

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
let nextCustomerId = 83;

function conflict(message: string, path: string): ApiResult<never> {
  return {
    ok: false,
    error: { timestamp: new Date().toISOString(), status: 409, error: "Conflict", message, path },
  };
}

export async function mockSaveCustomer(
  request: NguoiDungRequest,
  existing: NguoiDungResponse | null,
): Promise<ApiResult<NguoiDungResponse>> {
  await wait();
  const path = existing ? `/api/v1/users/${existing.maNguoiDung}` : "/api/v1/users";
  if (
    request.soDienThoai &&
    mockCustomers.some((c) => c.maNguoiDung !== existing?.maNguoiDung && c.soDienThoai === request.soDienThoai)
  )
    return conflict(CUSTOMER_MESSAGES.duplicatePhone, path);
  return {
    ok: true,
    data: {
      maNguoiDung: existing?.maNguoiDung ?? nextCustomerId++,
      maTaiKhoan: existing?.maTaiKhoan ?? null,
      tenDangNhap: existing?.tenDangNhap ?? null,
      email: existing?.email ?? null,
      ...request,
    },
  };
}

export async function mockCreateCustomerAccount(
  customer: NguoiDungResponse,
  request: CreateCustomerAccountRequest,
): Promise<ApiResult<NguoiDungResponse>> {
  await wait(800);
  const path = `/api/v1/users/${customer.maNguoiDung}/account`;
  if (customer.maTaiKhoan != null) return conflict(CUSTOMER_MESSAGES.hasAccount, path);
  const username = request.tenDangNhap.trim();
  const email = request.email.trim().toLowerCase();
  const usernames = [...mockCustomers.map((c) => c.tenDangNhap), ...mockEmployees.map((e) => e.tenDangNhap)];
  if (usernames.some((u) => u?.toLowerCase() === username.toLowerCase()))
    return conflict(CUSTOMER_MESSAGES.duplicateUsername, path);
  const emails = [...mockCustomers.map((c) => c.email), ...mockEmployees.map((e) => e.email)];
  if (emails.some((e) => e?.toLowerCase() === email)) return conflict(CUSTOMER_MESSAGES.duplicateEmail, path);
  return { ok: true, data: { ...customer, maTaiKhoan: 200 + customer.maNguoiDung, tenDangNhap: username, email } };
}

export async function mockDeleteCustomer(customer: NguoiDungResponse): Promise<ApiResult<null>> {
  await wait(600);
  void customer;
  return { ok: true, data: null };
}
