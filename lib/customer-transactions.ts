import { mockCustomers } from "./customers";
import type { ApiResult } from "./mock-api";
import { mockStaffDetail, mockVaccines } from "./mock-data";
import { MESSAGES, nowIsoDateTime, rules, type Rule } from "./validation";

export interface GiaoDichKhachHangResponse {
  maGiaoDich: number;
  maHoaDon: string;
  ngayGiaoDich: string;
  maNguoiDung: number;
  tenNguoiDung: string;
  soDienThoai: string | null;
  maVacXin: number;
  tenVacXin: string;
  donViTinh: string | null;
  soLuong: number;
  donGia: number | null;
  gia: number;
  maNhanVien: number | null;
  tenNhanVien: string | null;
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

function tx(
  maGiaoDich: number,
  ngayGiaoDich: string,
  maNguoiDung: number,
  maVacXin: number,
  soLuong: number,
  staff: { id: number; name: string } = { id: 4, name: "Đỗ Anh Tuấn" },
): GiaoDichKhachHangResponse {
  const customer = mockCustomers.find((c) => c.maNguoiDung === maNguoiDung)!;
  const vaccine = mockVaccines.find((v) => v.maVacXin === maVacXin)!;
  const gia = (vaccine.giaBan ?? 0) * soLuong;
  return {
    maGiaoDich,
    maHoaDon: `HDKH-${ngayGiaoDich.slice(0, 4)}-${String(maGiaoDich).padStart(6, "0")}`,
    ngayGiaoDich,
    maNguoiDung,
    tenNguoiDung: customer.hoTen,
    soDienThoai: customer.soDienThoai,
    maVacXin,
    tenVacXin: vaccine.tenVacXin,
    donViTinh: vaccine.donViTinh,
    soLuong,
    donGia: gia / soLuong,
    gia,
    maNhanVien: staff.id,
    tenNhanVien: staff.name,
  };
}

const admin = { id: 1, name: "Trần Quốc Huy" };

export const mockCustomerTransactions: GiaoDichKhachHangResponse[] = [
  tx(132, "2026-12-21T16:05:00", 80, 27, 1),
  tx(131, "2026-12-21T10:40:00", 15, 3, 1),
  tx(130, "2026-12-21T09:15:00", 82, 7, 1),
  tx(129, "2026-12-20T15:20:00", 58, 3, 2, admin),
  tx(128, "2026-12-19T08:10:00", 61, 23, 1),
  tx(127, "2026-12-18T14:30:00", 22, 11, 1),
  tx(126, "2026-12-16T09:00:00", 44, 31, 1),
  tx(125, "2026-12-12T10:15:00", 15, 15, 1, admin),
  tx(124, "2026-12-05T16:45:00", 80, 11, 1),
  { ...tx(123, "2026-11-28T11:00:00", 58, 19, 1), gia: 1_000_000, donGia: 1_000_000, maHoaDon: "HD-KM-1128" },
  tx(122, "2026-11-20T08:30:00", 22, 27, 3),
  tx(121, "2026-11-08T14:00:00", 15, 11, 1),
];

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));
let nextTransactionId = 133;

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

export async function mockSaveCustomerTransaction(
  request: GiaoDichKhachHangRequest,
  existing: GiaoDichKhachHangResponse | null,
  transactions: GiaoDichKhachHangResponse[],
): Promise<ApiResult<GiaoDichKhachHangResponse>> {
  await wait();
  const path = existing ? `/api/v1/customer-transactions/${existing.maGiaoDich}` : "/api/v1/customer-transactions";
  const invoice = request.maHoaDon?.trim() || null;
  if (
    invoice &&
    transactions.some(
      (t) => t.maGiaoDich !== existing?.maGiaoDich && t.maHoaDon.toLowerCase() === invoice.toLowerCase(),
    )
  )
    return failure(409, TRANSACTION_MESSAGES.duplicateInvoice, path);

  const customer = mockCustomers.find((c) => c.maNguoiDung === request.maNguoiDung);
  const vaccine = mockVaccines.find((v) => v.maVacXin === request.maVacXin);
  if (!customer || !vaccine) return failure(400, "Không tìm thấy khách hàng hoặc vắc xin", path);

  const soLuong = request.soLuong ?? existing?.soLuong ?? 1;
  const unchanged = existing && existing.maVacXin === request.maVacXin && existing.soLuong === soLuong;
  let gia = request.gia;
  if (gia == null) {
    if (unchanged) gia = existing.gia;
    else if (vaccine.giaBan == null) return failure(400, TRANSACTION_MESSAGES.noPrice(vaccine.tenVacXin), path);
    else gia = vaccine.giaBan * soLuong;
  }
  const id = existing?.maGiaoDich ?? nextTransactionId++;
  const ngayGiaoDich = request.ngayGiaoDich
    ? `${request.ngayGiaoDich.slice(0, 16)}:00`
    : (existing?.ngayGiaoDich ?? `${nowIsoDateTime()}:00`);
  return {
    ok: true,
    data: {
      maGiaoDich: id,
      maHoaDon: invoice ?? existing?.maHoaDon ?? `HDKH-${ngayGiaoDich.slice(0, 4)}-${String(id).padStart(6, "0")}`,
      ngayGiaoDich,
      maNguoiDung: customer.maNguoiDung,
      tenNguoiDung: customer.hoTen,
      soDienThoai: customer.soDienThoai,
      maVacXin: vaccine.maVacXin,
      tenVacXin: vaccine.tenVacXin,
      donViTinh: vaccine.donViTinh,
      soLuong,
      donGia: Math.round((gia / soLuong) * 100) / 100,
      gia,
      maNhanVien: existing?.maNhanVien ?? mockStaffDetail.maNhanVien,
      tenNhanVien: existing?.tenNhanVien ?? mockStaffDetail.hoTen,
    },
  };
}

export async function mockDeleteCustomerTransaction(transaction: GiaoDichKhachHangResponse): Promise<ApiResult<null>> {
  await wait(600);
  void transaction;
  return { ok: true, data: null };
}

export function findCustomerTransaction(id: string) {
  return mockCustomerTransactions.find((t) => String(t.maGiaoDich) === id) ?? null;
}

export function customerTransactionParams() {
  return mockCustomerTransactions.map((t) => ({ id: String(t.maGiaoDich) }));
}
