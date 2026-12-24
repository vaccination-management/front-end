import { ROLE_BADGE, ROLE_LABELS } from "./format";
import type { TaiKhoanChiTietResponse, VaiTro } from "./types";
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
