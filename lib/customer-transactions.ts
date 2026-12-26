import { MESSAGES, rules, type Rule } from "./validation";

export interface GiaoDichKhachHangResponse {
  maGiaoDich: number;
  maHoaDon: string;
  ngayGiaoDich: string;
  maNguoiDung: number;
  tenNguoiDung: string;
  soDienThoai: string | null;
  /** Customer's address and guardian, printed on the receipt. */
  diaChi: string | null;
  nguoiGiamHo: string | null;
  maVacXin: number;
  tenVacXin: string;
  donViTinh: string | null;
  soLuong: number;
  donGia: number | null;
  gia: number;
  maNhanVien: number | null;
  tenNhanVien: string | null;
}

/**
 * A customer the cashier can bill (GET /customer-transactions/lookups/customers). Finance staff may not read full
 * customer profiles (/users), so this carries only what picking the payer needs.
 */
export interface KhachHangThuTienResponse {
  maNguoiDung: number;
  hoTen: string;
  soDienThoai: string | null;
  email: string | null;
}

export interface GiaoDichKhachHangRequest {
  maNguoiDung: number;
  maVacXin: number;
  maHoaDon: string | null;
  ngayGiaoDich: string | null;
  soLuong: number | null;
  gia: number | null;
}

export const TRANSACTION_LIMITS = { invoice: 50, quantityMax: 100, totalDigits: 16 };

export const TRANSACTION_MESSAGES = {
  invoiceMax: `Mã hóa đơn tối đa ${TRANSACTION_LIMITS.invoice} ký tự`,
  dateNotFuture: "Ngày giao dịch không được ở tương lai",
  quantityPositive: "Số lượng phải lớn hơn 0",
  quantityMax: `Số lượng tối đa ${TRANSACTION_LIMITS.quantityMax}`,
  totalInvalid: "Tổng tiền không hợp lệ",
  duplicateInvoice: "Mã hóa đơn đã tồn tại",
  noPrice: (vaccine: string) => `Vắc xin ${vaccine} chưa có giá bán, vui lòng nhập tổng tiền`,
};

export const transactionRules = {
  customer: <T>(): Rule<T>[] => [rules.required<T>(MESSAGES.customerRequired)],
  vaccine: <T>(): Rule<T>[] => [rules.required<T>(MESSAGES.vaccineRequired)],
  invoice: <T>(): Rule<T>[] => [rules.maxLength<T>(TRANSACTION_LIMITS.invoice, TRANSACTION_MESSAGES.invoiceMax)],
  date: <T>(): Rule<T>[] => [rules.notFutureDateTime<T>(TRANSACTION_MESSAGES.dateNotFuture)],
  quantity: <T>(): Rule<T>[] => [
    rules.positiveInteger<T>(TRANSACTION_MESSAGES.quantityPositive),
    rules.maxNumber<T>(() => TRANSACTION_LIMITS.quantityMax, () => TRANSACTION_MESSAGES.quantityMax),
  ],
  total: <T>(): Rule<T>[] => [
    rules.pattern<T>(new RegExp(`^\\d{1,${TRANSACTION_LIMITS.totalDigits}}$`), TRANSACTION_MESSAGES.totalInvalid),
  ],
};
