"use server";

import type { GiaoDichKhachHangRequest, GiaoDichKhachHangResponse } from "@/lib/customer-transactions";
import { apiCall, type ApiResult } from "./server";

type TransactionRef = Pick<GiaoDichKhachHangResponse, "maGiaoDich">;

export async function saveCustomerTransactionAction(
  request: GiaoDichKhachHangRequest,
  existing: TransactionRef | null,
): Promise<ApiResult<GiaoDichKhachHangResponse>> {
  const body = { ...request, ngayGiaoDich: request.ngayGiaoDich ? `${request.ngayGiaoDich.slice(0, 16)}:00` : null };
  return existing
    ? apiCall<GiaoDichKhachHangResponse>("PUT", `/customer-transactions/${existing.maGiaoDich}`, { body })
    : apiCall<GiaoDichKhachHangResponse>("POST", "/customer-transactions", { body });
}

export async function deleteCustomerTransactionAction(transaction: TransactionRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/customer-transactions/${transaction.maGiaoDich}`);
}
