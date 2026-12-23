import { mockCustomers } from "./customers";
import { ROLE_BADGE, ROLE_LABELS } from "./format";
import type { ApiResult } from "./mock-api";
import { mockEmployees, mockRoles, mockStaffDetail } from "./mock-data";
import type { TaiKhoanChiTietResponse, TrangThaiTaiKhoan, VaiTro } from "./types";
import { rules, type Rule } from "./validation";

export interface RoleItem {
  maVaiTro: number;
  tenVaiTro: string;
  moTa: string | null;
}

export type AccountItem = Omit<TaiKhoanChiTietResponse, "tenVaiTro"> & { tenVaiTro: string };

export interface VaiTroRequest {
  tenVaiTro: string;
  moTa: string | null;
}

export const SYSTEM_ROLES: string[] = ["ADMIN", "NV_Y_TE", "NV_KHO", "NV_TAI_CHINH", "NV_HO_TRO", "NGUOI_DUNG"];
export const CUSTOMER_ROLE = "NGUOI_DUNG";

export const isSystemRole = (name: string) => SYSTEM_ROLES.includes(name);
export const roleLabel = (name: string) => ROLE_LABELS[name as VaiTro] ?? name;
export const roleBadge = (name: string) =>
  ROLE_BADGE[name as VaiTro] ?? "bg-indigo-50 text-indigo-700 ring-indigo-600/20";

export const ROLE_LIMITS = { name: 50, description: 255 };

export const ACCOUNT_MESSAGES = {
  roleNameRequired: "Tên vai trò không được để trống",
  roleNameMax: `Tên vai trò tối đa ${ROLE_LIMITS.name} ký tự`,
  roleNameFormat: "Tên vai trò chỉ gồm chữ in hoa không dấu, số và dấu gạch dưới, bắt đầu bằng chữ cái",
  roleDescriptionMax: `Mô tả tối đa ${ROLE_LIMITS.description} ký tự`,
  roleNameTaken: "Tên vai trò đã tồn tại",
  systemRoleRename: (name: string) => `Không thể đổi tên vai trò hệ thống ${name}`,
  systemRoleDelete: (name: string) => `Không thể xóa vai trò hệ thống ${name}`,
  roleInUse: "Vai trò đang được gán cho tài khoản, không thể xóa",
  selfStatus: "Không thể thay đổi trạng thái tài khoản của chính mình",
  selfRole: "Không thể thay đổi vai trò của chính mình",
  customerRoleOnly: `Tài khoản khách hàng chỉ được mang vai trò ${CUSTOMER_ROLE}`,
  staffNotCustomer: `Tài khoản nhân viên không thể chuyển sang vai trò ${CUSTOMER_ROLE}`,
};

export const roleRules = {
  name: <T>(): Rule<T>[] => [
    rules.required<T>(ACCOUNT_MESSAGES.roleNameRequired),
    rules.maxLength<T>(ROLE_LIMITS.name, ACCOUNT_MESSAGES.roleNameMax),
    rules.pattern<T>(/^[A-Z][A-Z0-9_]*$/, ACCOUNT_MESSAGES.roleNameFormat),
  ],
  description: <T>(): Rule<T>[] => [rules.maxLength<T>(ROLE_LIMITS.description, ACCOUNT_MESSAGES.roleDescriptionMax)],
};

export const mockRoleItems: RoleItem[] = [
  ...mockRoles,
  { maVaiTro: 7, tenVaiTro: "NV_LE_TAN", moTa: "Lễ tân tiếp đón, hướng dẫn khách tại sảnh" },
];

const staffAccounts: AccountItem[] = mockEmployees.map((e) => ({
  maTaiKhoan: e.maTaiKhoan ?? 0,
  tenDangNhap: e.tenDangNhap ?? "",
  email: e.email,
  maVaiTro: e.maVaiTro ?? 0,
  tenVaiTro: e.tenVaiTro ?? "",
  trangThai: e.trangThai ?? "HOAT_DONG",
  maNguoiDung: null,
  maNhanVien: e.maNhanVien,
  hoTen: e.hoTen,
  ngaySinh: null,
  gioiTinh: null,
  diaChi: e.diaChi,
  soDienThoai: null,
  nguoiGiamHo: null,
  cmnd: e.cmnd,
}));

const customerAccounts: AccountItem[] = mockCustomers
  .filter((c) => c.maTaiKhoan != null)
  .map((c) => ({
    maTaiKhoan: c.maTaiKhoan!,
    tenDangNhap: c.tenDangNhap ?? "",
    email: c.email,
    maVaiTro: 6,
    tenVaiTro: CUSTOMER_ROLE,
    trangThai: c.maNguoiDung === 58 ? ("BI_KHOA" as const) : ("HOAT_DONG" as const),
    maNguoiDung: c.maNguoiDung,
    maNhanVien: null,
    hoTen: c.hoTen,
    ngaySinh: c.ngaySinh,
    gioiTinh: c.gioiTinh,
    diaChi: c.diaChi,
    soDienThoai: c.soDienThoai,
    nguoiGiamHo: c.nguoiGiamHo,
    cmnd: null,
  }));

export const mockAccounts: AccountItem[] = [...staffAccounts, ...customerAccounts].sort(
  (a, b) => b.maTaiKhoan - a.maTaiKhoan,
);

export const isCurrentAccount = (account: AccountItem) =>
  account.maNhanVien != null && account.maNhanVien === mockStaffDetail.maNhanVien;

const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));
let nextRoleId = 8;

function failure(status: number, message: string, path: string): ApiResult<never> {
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

export async function mockUpdateAccountStatus(
  account: AccountItem,
  trangThai: TrangThaiTaiKhoan,
): Promise<ApiResult<AccountItem>> {
  await wait();
  if (isCurrentAccount(account))
    return failure(400, ACCOUNT_MESSAGES.selfStatus, `/api/v1/accounts/${account.maTaiKhoan}/status`);
  return { ok: true, data: { ...account, trangThai } };
}

export async function mockUpdateAccountRole(account: AccountItem, role: RoleItem): Promise<ApiResult<AccountItem>> {
  await wait();
  const path = `/api/v1/accounts/${account.maTaiKhoan}/role`;
  if (isCurrentAccount(account)) return failure(400, ACCOUNT_MESSAGES.selfRole, path);
  if (account.maNguoiDung != null && role.tenVaiTro !== CUSTOMER_ROLE)
    return failure(400, ACCOUNT_MESSAGES.customerRoleOnly, path);
  if (account.maNhanVien != null && role.tenVaiTro === CUSTOMER_ROLE)
    return failure(400, ACCOUNT_MESSAGES.staffNotCustomer, path);
  return { ok: true, data: { ...account, maVaiTro: role.maVaiTro, tenVaiTro: role.tenVaiTro } };
}

export async function mockSaveRole(
  request: VaiTroRequest,
  existing: RoleItem | null,
  roles: RoleItem[],
): Promise<ApiResult<RoleItem>> {
  await wait();
  const path = existing ? `/api/v1/roles/${existing.maVaiTro}` : "/api/v1/roles";
  if (existing && isSystemRole(existing.tenVaiTro) && existing.tenVaiTro !== request.tenVaiTro)
    return failure(400, ACCOUNT_MESSAGES.systemRoleRename(existing.tenVaiTro), path);
  if (roles.some((r) => r.maVaiTro !== existing?.maVaiTro && r.tenVaiTro === request.tenVaiTro))
    return failure(409, ACCOUNT_MESSAGES.roleNameTaken, path);
  return { ok: true, data: { maVaiTro: existing?.maVaiTro ?? nextRoleId++, ...request } };
}

export async function mockDeleteRole(role: RoleItem, accounts: AccountItem[]): Promise<ApiResult<null>> {
  await wait();
  const path = `/api/v1/roles/${role.maVaiTro}`;
  if (isSystemRole(role.tenVaiTro)) return failure(400, ACCOUNT_MESSAGES.systemRoleDelete(role.tenVaiTro), path);
  if (accounts.some((a) => a.maVaiTro === role.maVaiTro)) return failure(409, ACCOUNT_MESSAGES.roleInUse, path);
  return { ok: true, data: null };
}
