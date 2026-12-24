import { LIMITS, MESSAGES, rules, type Rule } from "./validation";

export interface NhaCungCapResponse {
  maNhaCungCap: number;
  tenNhaCungCap: string;
  soDienThoai: string | null;
  email: string | null;
  diaChi: string | null;
}

export interface NhaCungCapRequest {
  tenNhaCungCap: string;
  soDienThoai: string | null;
  email: string | null;
  diaChi: string | null;
}

export interface GiaoDichNhaCungCapResponse {
  maGiaoDich: number;
  maHoaDon: string;
  ngayGiaoDich: string;
  maNhaCungCap: number;
  tenNhaCungCap: string;
  maVacXin: number;
  tenVacXin: string;
  soLuong: number;
  gia: number;
  donGia: number;
  maNhanVien: number | null;
  tenNhanVien: string | null;
}

export const SUPPLIER_LIMITS = { name: 200 };

export const SUPPLIER_MESSAGES = {
  nameRequired: "Tên nhà cung cấp không được để trống",
  nameMax: `Tên nhà cung cấp tối đa ${SUPPLIER_LIMITS.name} ký tự`,
  phoneFormat: "Số điện thoại phải gồm 10-11 chữ số, bắt đầu bằng 0",
};

export const supplierRules = {
  name: <T>(): Rule<T>[] => [
    rules.required<T>(SUPPLIER_MESSAGES.nameRequired),
    rules.maxLength<T>(SUPPLIER_LIMITS.name, SUPPLIER_MESSAGES.nameMax),
  ],
  phone: <T>(): Rule<T>[] => [rules.pattern<T>(/^0\d{9,10}$/, SUPPLIER_MESSAGES.phoneFormat)],
  address: <T>(): Rule<T>[] => [rules.maxLength<T>(LIMITS.address, MESSAGES.addressMax)],
};
