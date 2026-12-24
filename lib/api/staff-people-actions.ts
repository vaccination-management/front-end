"use server";

import type { AccountItem, RoleItem, VaiTroRequest } from "@/lib/accounts";
import type { CreateCustomerAccountRequest } from "@/lib/customers";
import type {
  CreateEmployeeRequest,
  NguoiDungRequest,
  NguoiDungResponse,
  NhanVienRequest,
  NhanVienResponse,
  TrangThaiTaiKhoan,
} from "@/lib/types";
import { apiCall, type ApiResult } from "./server";

type CustomerRef = Pick<NguoiDungResponse, "maNguoiDung">;
type EmployeeRef = Pick<NhanVienResponse, "maNhanVien">;
type AccountRef = Pick<AccountItem, "maTaiKhoan">;
type RoleRef = Pick<RoleItem, "maVaiTro">;

export async function saveCustomerAction(
  request: NguoiDungRequest,
  existing: CustomerRef | null,
): Promise<ApiResult<NguoiDungResponse>> {
  return existing
    ? apiCall<NguoiDungResponse>("PUT", `/users/${existing.maNguoiDung}`, { body: request })
    : apiCall<NguoiDungResponse>("POST", "/users", { body: request });
}

export async function createCustomerAccountAction(
  customer: CustomerRef,
  request: CreateCustomerAccountRequest,
): Promise<ApiResult<NguoiDungResponse>> {
  return apiCall<NguoiDungResponse>("POST", `/users/${customer.maNguoiDung}/account`, { body: request });
}

export async function deleteCustomerAction(customer: CustomerRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/users/${customer.maNguoiDung}`);
}

export async function createEmployeeAction(request: CreateEmployeeRequest): Promise<ApiResult<NhanVienResponse>> {
  return apiCall<NhanVienResponse>("POST", "/employees", { body: request });
}

export async function updateEmployeeAction(
  employee: EmployeeRef,
  request: NhanVienRequest,
): Promise<ApiResult<NhanVienResponse>> {
  return apiCall<NhanVienResponse>("PUT", `/employees/${employee.maNhanVien}`, { body: request });
}

export async function deleteEmployeeAction(employee: EmployeeRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/employees/${employee.maNhanVien}`);
}

export async function updateAccountStatusAction(
  account: AccountRef,
  trangThai: TrangThaiTaiKhoan,
): Promise<ApiResult<AccountItem>> {
  return apiCall<AccountItem>("PATCH", `/accounts/${account.maTaiKhoan}/status`, { body: { trangThai } });
}

export async function updateAccountRoleAction(account: AccountRef, role: RoleRef): Promise<ApiResult<AccountItem>> {
  return apiCall<AccountItem>("PATCH", `/accounts/${account.maTaiKhoan}/role`, { body: { maVaiTro: role.maVaiTro } });
}

export async function saveRoleAction(request: VaiTroRequest, existing: RoleRef | null): Promise<ApiResult<RoleItem>> {
  return existing
    ? apiCall<RoleItem>("PUT", `/roles/${existing.maVaiTro}`, { body: request })
    : apiCall<RoleItem>("POST", "/roles", { body: request });
}

export async function deleteRoleAction(role: RoleRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/roles/${role.maVaiTro}`);
}
