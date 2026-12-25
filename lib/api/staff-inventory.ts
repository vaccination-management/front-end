import type { GiaoDichNhaCungCapResponse, NhaCungCapResponse } from "@/lib/suppliers";
import type { KhoVacXinResponse, PhieuNhapXuatKhoResponse } from "@/lib/types";
import { apiGetAll, apiGetOrNull } from "./server";

export { getPublicVaccine as getVaccine, getPublicVaccines as getVaccines } from "./public";

const isId = (id: string) => /^\d+$/.test(id);

export const getLots = () => apiGetAll<KhoVacXinResponse>("/inventory-lots");

export const getReceipts = async () =>
  (await apiGetAll<PhieuNhapXuatKhoResponse>("/stock-receipts")).sort(
    (a, b) => b.ngayThucHien.localeCompare(a.ngayThucHien) || b.maPhieuKho - a.maPhieuKho,
  );

export const getSuppliers = () => apiGetAll<NhaCungCapResponse>("/suppliers");

export const getSupplier = (id: string) =>
  isId(id) ? apiGetOrNull<NhaCungCapResponse>(`/suppliers/${id}`) : Promise.resolve(null);

export const getSupplierTransactions = async (maNhaCungCap?: number) =>
  (await apiGetAll<GiaoDichNhaCungCapResponse>("/supplier-transactions", { maNhaCungCap })).sort((a, b) =>
    b.ngayGiaoDich.localeCompare(a.ngayGiaoDich),
  );

export const getSupplierTransaction = (id: string) =>
  isId(id) ? apiGetOrNull<GiaoDichNhaCungCapResponse>(`/supplier-transactions/${id}`) : Promise.resolve(null);

export const getReceipt = (id: string) =>
  isId(id) ? apiGetOrNull<PhieuNhapXuatKhoResponse>(`/stock-receipts/${id}`) : Promise.resolve(null);

export const getLot = (id: number) => apiGetOrNull<KhoVacXinResponse>(`/inventory-lots/${id}`);
