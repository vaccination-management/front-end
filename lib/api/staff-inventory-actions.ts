"use server";

import type { NhaCungCapRequest, NhaCungCapResponse } from "@/lib/suppliers";
import type {
  ExportStockRequest,
  ImportStockRequest,
  KhoVacXinRequest,
  KhoVacXinResponse,
  PhieuNhapXuatKhoResponse,
  VacXinResponse,
} from "@/lib/types";
import type { VacXinRequest } from "@/lib/vaccines";
import { apiCall, type ApiResult } from "./server";

export interface StockResult {
  receipt: PhieuNhapXuatKhoResponse;
  lot: KhoVacXinResponse;
}

export async function saveVaccineAction(
  request: VacXinRequest,
  existing: Pick<VacXinResponse, "maVacXin"> | null,
): Promise<ApiResult<VacXinResponse>> {
  return existing
    ? apiCall<VacXinResponse>("PUT", `/vaccines/${existing.maVacXin}`, { body: request })
    : apiCall<VacXinResponse>("POST", "/vaccines", { body: request });
}

export async function deleteVaccineAction(vaccine: Pick<VacXinResponse, "maVacXin">): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/vaccines/${vaccine.maVacXin}`);
}

async function moveStock(
  kind: "import" | "export",
  request: ImportStockRequest | ExportStockRequest,
  idempotencyKey: string,
): Promise<ApiResult<StockResult>> {
  const receipt = await apiCall<PhieuNhapXuatKhoResponse>("POST", `/stock-receipts/${kind}`, {
    body: request,
    headers: { "Idempotency-Key": idempotencyKey },
  });
  if (!receipt.ok) return receipt;
  const lot = await apiCall<KhoVacXinResponse>("GET", `/inventory-lots/${receipt.data.maLoKho}`);
  if (!lot.ok) return lot;
  return { ok: true, data: { receipt: receipt.data, lot: lot.data } };
}

export async function importStockAction(request: ImportStockRequest, idempotencyKey: string) {
  return moveStock("import", request, idempotencyKey);
}

export async function exportStockAction(request: ExportStockRequest, idempotencyKey: string) {
  return moveStock("export", request, idempotencyKey);
}

export async function updateLotAction(
  lot: Pick<KhoVacXinResponse, "maLoKho">,
  request: KhoVacXinRequest,
): Promise<ApiResult<KhoVacXinResponse>> {
  return apiCall<KhoVacXinResponse>("PUT", `/inventory-lots/${lot.maLoKho}`, { body: request });
}

export async function deleteLotAction(lot: Pick<KhoVacXinResponse, "maLoKho">): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/inventory-lots/${lot.maLoKho}`);
}

export async function saveSupplierAction(
  request: NhaCungCapRequest,
  existing: Pick<NhaCungCapResponse, "maNhaCungCap"> | null,
): Promise<ApiResult<NhaCungCapResponse>> {
  return existing
    ? apiCall<NhaCungCapResponse>("PUT", `/suppliers/${existing.maNhaCungCap}`, { body: request })
    : apiCall<NhaCungCapResponse>("POST", "/suppliers", { body: request });
}

export async function deleteSupplierAction(
  supplier: Pick<NhaCungCapResponse, "maNhaCungCap">,
): Promise<ApiResult<null>> {
  return apiCall<null>("DELETE", `/suppliers/${supplier.maNhaCungCap}`);
}
