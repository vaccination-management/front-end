"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  FormSuccess,
  ResetFiltersButton,
  SelectField,
  TextField,
} from "@/components/ui/form-field";
import { Pagination } from "@/components/ui/pagination";
import { deleteSupplierTransactionAction } from "@/lib/api/staff-supplier-transaction-actions";
import type { PageInfo } from "@/lib/api/paging";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { emptySupplierTransactionFilters, type SupplierTransactionFilters } from "@/lib/list-filters";
import type { GiaoDichNhaCungCapResponse, NhaCungCapResponse } from "@/lib/suppliers";
import type { VacXinResponse } from "@/lib/types";
import { useSyncedList, useUrlFilters } from "@/lib/use-url-filters";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800";

interface SupplierTransactionListProps {
  transactions: GiaoDichNhaCungCapResponse[];
  info: PageInfo;
  filters: SupplierTransactionFilters;
  suppliers: NhaCungCapResponse[];
  vaccines: VacXinResponse[];
}

export function SupplierTransactionList({
  transactions: items,
  info,
  filters: initial,
  suppliers,
  vaccines,
}: SupplierTransactionListProps) {
  const router = useRouter();
  const [transactions, setTransactions] = useSyncedList(items);
  const { filters, setFilter, reset, isDefault, pending } = useUrlFilters(initial, emptySupplierTransactionFilters, [
    "keyword",
  ]);
  const [pendingDelete, setPendingDelete] = useState<GiaoDichNhaCungCapResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const total = transactions.reduce((sum, t) => sum + t.gia, 0);
  const doses = transactions.reduce((sum, t) => sum + t.soLuong, 0);

  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    const result = await deleteSupplierTransactionAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) {
      setError(result.error.message);
      setPendingDelete(null);
      return;
    }
    setTransactions((prev) => prev.filter((t) => t.maGiaoDich !== pendingDelete.maGiaoDich));
    setNotice(`Đã xóa giao dịch ${pendingDelete.maHoaDon} với ${pendingDelete.tenNhaCungCap}.`);
    setPendingDelete(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-56 sm:flex-1">
            <TextField
              id="gdncc-tu-khoa"
              label="Mã hóa đơn"
              icon="search"
              placeholder="Tìm theo mã hóa đơn"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-60">
            <SelectField
              id="gdncc-nha-cung-cap"
              label="Nhà cung cấp"
              placeholder="Tất cả nhà cung cấp"
              options={suppliers.map((s) => ({ value: String(s.maNhaCungCap), label: s.tenNhaCungCap }))}
              value={filters.maNhaCungCap}
              onChange={(e) => setFilter("maNhaCungCap", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-52">
            <SelectField
              id="gdncc-vac-xin"
              label="Vắc xin"
              placeholder="Tất cả vắc xin"
              options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
              value={filters.maVacXin}
              onChange={(e) => setFilter("maVacXin", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="gdncc-tu-ngay"
              label="Từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="gdncc-den-ngay"
              label="Đến ngày"
              type="date"
              min={filters.tuNgay || undefined}
              value={filters.denNgay}
              onChange={(e) => setFilter("denNgay", e.target.value)}
            />
          </div>
        </FieldRow>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">{formatNumber(info.totalElements)}</strong> giao dịch · trên trang này{" "}
            <strong className="text-slate-900">{formatNumber(doses)}</strong> liều, giá trị{" "}
            <strong className="tabular-nums text-teal-800">{formatCurrency(total)}</strong>
          </p>
          <ResetFiltersButton onClick={reset} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />
      <FormAlert message={error} />

      <section
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-opacity ${pending ? "opacity-60" : ""}`}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Hóa đơn</th>
                <th className="px-3 py-3 font-semibold">Nhà cung cấp</th>
                <th className="px-3 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 text-right font-semibold">Số lượng</th>
                <th className="px-3 py-3 text-right font-semibold">Đơn giá</th>
                <th className="px-3 py-3 text-right font-semibold">Tổng giá trị</th>
                <th className="px-3 py-3 font-semibold">Người lập</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((t) => (
                <tr key={t.maGiaoDich} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <p className="font-medium tabular-nums text-slate-900">{t.maHoaDon}</p>
                    <p className="text-xs tabular-nums text-slate-500">{formatDateTime(t.ngayGiaoDich)}</p>
                  </td>
                  <td className="px-3 py-3">
                    <Link href={`/suppliers/${t.maNhaCungCap}`} className="font-medium text-slate-800 hover:text-teal-700">
                      {t.tenNhaCungCap}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-slate-700">{t.tenVacXin}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatNumber(t.soLuong)}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-700">
                    {formatCurrency(t.donGia)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums text-slate-900">
                    {formatCurrency(t.gia)}
                  </td>
                  <td className="px-3 py-3 text-slate-600">{t.tenNhanVien ?? "—"}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/supplier-transactions/${t.maGiaoDich}/edit`}
                        className={iconButton}
                        title="Sửa giao dịch"
                      >
                        <Icon name="pencil" className="size-4.5" />
                        <span className="sr-only">Sửa giao dịch</span>
                      </Link>
                      <button
                        type="button"
                        className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                        title="Xóa giao dịch"
                        onClick={() => {
                          setNotice(null);
                          setError(null);
                          setPendingDelete(t);
                        }}
                      >
                        <Icon name="trash" className="size-4.5" />
                        <span className="sr-only">Xóa giao dịch</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {transactions.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="wallet" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có giao dịch phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi nhà cung cấp, vắc xin hoặc khoảng ngày.</p>
          </div>
        )}
        {info.totalElements > 0 && <Pagination info={info} label="giao dịch" />}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa giao dịch?"
        confirmLabel="Xóa giao dịch"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Hóa đơn <strong>{pendingDelete?.maHoaDon}</strong> ({formatCurrency(pendingDelete?.gia)}) với{" "}
          {pendingDelete?.tenNhaCungCap} sẽ bị xóa và không còn tính vào chi phí nhập hàng.
        </p>
      </ConfirmDialog>
    </div>
  );
}
