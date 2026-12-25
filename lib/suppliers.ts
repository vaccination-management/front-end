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

export interface GiaoDichNhaCungCapRequest {
  maNhaCungCap: number;
  maVacXin: number;
  maHoaDon: string;
  ngayGiaoDich: string | null;
  soLuong: number;
  gia: number;
}

export const SUPPLIER_TRANSACTION_LIMITS = { invoice: 50, quantityDigits: 9, totalDigits: 16 };

export const SUPPLIER_TRANSACTION_MESSAGES = {
  supplierRequired: "Vui lòng chọn nhà cung cấp",
  vaccineRequired: "Vui lòng chọn vắc xin",
  invoiceRequired: "Mã hóa đơn không được để trống",
  invoiceMax: `Mã hóa đơn tối đa ${SUPPLIER_TRANSACTION_LIMITS.invoice} ký tự`,
  dateNotFuture: "Ngày giao dịch không được ở tương lai",
  quantityRequired: "Số lượng không được để trống",
  quantityPositive: "Số lượng phải lớn hơn 0",
  totalRequired: "Tổng giá trị hóa đơn không được để trống",
  totalInvalid: "Tổng giá trị hóa đơn không hợp lệ",
  duplicateInvoice: "Mã hóa đơn đã tồn tại",
};

const M = SUPPLIER_TRANSACTION_MESSAGES;

export const supplierTransactionRules = {
  supplier: <T>(): Rule<T>[] => [rules.required<T>(M.supplierRequired)],
  vaccine: <T>(): Rule<T>[] => [rules.required<T>(M.vaccineRequired)],
  invoice: <T>(): Rule<T>[] => [
    rules.required<T>(M.invoiceRequired),
    rules.maxLength<T>(SUPPLIER_TRANSACTION_LIMITS.invoice, M.invoiceMax),
  ],
  date: <T>(): Rule<T>[] => [rules.notFutureDateTime<T>(M.dateNotFuture)],
  quantity: <T>(): Rule<T>[] => [rules.required<T>(M.quantityRequired), rules.positiveInteger<T>(M.quantityPositive)],
  total: <T>(): Rule<T>[] => [
    rules.required<T>(M.totalRequired),
    rules.pattern<T>(new RegExp(String.raw`^\d{1,${SUPPLIER_TRANSACTION_LIMITS.totalDigits}}$`), M.totalInvalid),
  ],
};
