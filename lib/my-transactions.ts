import { mockCustomerTransactions, type GiaoDichKhachHangResponse } from "./customer-transactions";
import { mockCustomerDetail } from "./mock-data";

const customerId = mockCustomerDetail.maNguoiDung ?? 0;

export function myTransactions(): GiaoDichKhachHangResponse[] {
  return mockCustomerTransactions
    .filter((t) => t.maNguoiDung === customerId)
    .sort((a, b) => b.ngayGiaoDich.localeCompare(a.ngayGiaoDich));
}

export function findMyTransaction(id: string) {
  return myTransactions().find((t) => String(t.maGiaoDich) === id) ?? null;
}

export function myTransactionParams() {
  return myTransactions().map((t) => ({ id: String(t.maGiaoDich) }));
}
