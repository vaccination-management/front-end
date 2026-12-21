import type { ApiResult } from "./mock-api";
import { mockVaccines } from "./mock-data";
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

export const mockSuppliers: NhaCungCapResponse[] = [
  { maNhaCungCap: 1, tenNhaCungCap: "Công ty CP Dược phẩm Minh An", soDienThoai: "02838123456", email: "kinhdoanh@minhan-pharma.local", diaChi: "25 Nguyễn Thị Minh Khai, Quận 1, TP. Hồ Chí Minh" },
  { maNhaCungCap: 2, tenNhaCungCap: "Công ty CP Vắc xin Phương Nam", soDienThoai: "0909123456", email: "sales@phuongnam-vaccine.local", diaChi: "Lô B4, KCN Tân Bình, TP. Hồ Chí Minh" },
  { maNhaCungCap: 3, tenNhaCungCap: "Công ty TNHH Thiết bị Y tế Hòa Bình", soDienThoai: "02437765432", email: null, diaChi: "118 Giải Phóng, Hai Bà Trưng, Hà Nội" },
  { maNhaCungCap: 4, tenNhaCungCap: "Công ty TNHH Dược phẩm Sao Mai", soDienThoai: "0912345678", email: "lienhe@saomai.local", diaChi: "Hải Châu, Đà Nẵng" },
];

function tx(
  maGiaoDich: number,
  maHoaDon: string,
  ngayGiaoDich: string,
  maNhaCungCap: number,
  maVacXin: number,
  soLuong: number,
  donGia: number,
): GiaoDichNhaCungCapResponse {
  const supplier = mockSuppliers.find((s) => s.maNhaCungCap === maNhaCungCap)!;
  const vaccine = mockVaccines.find((v) => v.maVacXin === maVacXin)!;
  return {
    maGiaoDich,
    maHoaDon,
    ngayGiaoDich,
    maNhaCungCap,
    tenNhaCungCap: supplier.tenNhaCungCap,
    maVacXin,
    tenVacXin: vaccine.tenVacXin,
    soLuong,
    gia: soLuong * donGia,
    donGia,
    maNhanVien: 4,
    tenNhanVien: "Đỗ Anh Tuấn",
  };
}

export const mockSupplierTransactions: GiaoDichNhaCungCapResponse[] = [
  tx(41, "HDNCC-2026-000041", "2026-12-21T08:00:00", 2, 23, 210, 320_000),
  tx(38, "HDNCC-2026-000038", "2026-12-10T09:00:00", 1, 3, 100, 250_000),
  tx(35, "HDNCC-2026-000035", "2026-11-18T10:30:00", 1, 11, 60, 2_300_000),
  tx(31, "HDNCC-2026-000031", "2026-11-05T08:45:00", 1, 3, 240, 245_000),
  tx(27, "HDNCC-2026-000027", "2026-10-02T14:00:00", 4, 15, 150, 1_050_000),
  tx(22, "HDNCC-2026-000022", "2026-09-12T09:15:00", 2, 7, 100, 780_000),
];

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
let nextSupplierId = 5;

export async function mockSaveSupplier(
  request: NhaCungCapRequest,
  existing: NhaCungCapResponse | null,
): Promise<ApiResult<NhaCungCapResponse>> {
  await wait();
  return { ok: true, data: { maNhaCungCap: existing?.maNhaCungCap ?? nextSupplierId++, ...request } };
}

export async function mockDeleteSupplier(supplier: NhaCungCapResponse): Promise<ApiResult<null>> {
  await wait();
  void supplier;
  return { ok: true, data: null };
}
