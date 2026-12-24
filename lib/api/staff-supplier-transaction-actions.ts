"use server";

import type { GiaoDichNhaCungCapRequest, GiaoDichNhaCungCapResponse } from "@/lib/suppliers";
import { apiCall, type ApiResult } from "./server";

type TransactionRef = Pick<GiaoDichNhaCungCapResponse, "maGiaoDich">;

export async function saveSupplierTransactionAction(
  request: GiaoDichNhaCungCapRequest,
  existing: TransactionRef | null,
): Promise<ApiResult<GiaoDichNhaCungCapResponse>> {
  const body = { ...request, ngayGiaoDich: request.ngayGiaoDich ? `${request.ngayGiaoDich.slice(0, 16)}:00` : null };
  return existing
    ? apiCall<GiaoDichNhaCungCapResponse>("PUT", `/supplier-transactions/${existing.maGiaoDich}`, { body })
    : apiCall<GiaoDichNhaCungCapResponse>("POST", "/supplier-transactions", { body });
}

export async function deleteSupplierTransactionAction(transaction: TransactionRef): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/supplier-transactions/${transaction.maGiaoDich}`);
}
