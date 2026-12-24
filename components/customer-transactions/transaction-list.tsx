"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  compactFieldClass,
  FieldRow,
  FormSuccess,
  ResetFiltersButton,
  SelectField,
  TextField,
} from "@/components/ui/form-field";
import type { GiaoDichKhachHangResponse } from "@/lib/customer-transactions";
import { deleteCustomerTransactionAction } from "@/lib/api/staff-finance-actions";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import type { VacXinResponse } from "@/lib/types";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800";

interface Filters {
  keyword: string;
  maVacXin: string;
  tuNgay: string;
  denNgay: string;
}

const emptyFilters: Filters = { keyword: "", maVacXin: "", tuNgay: "", denNgay: "" };

function matches(t: GiaoDichKhachHangResponse, f: Filters) {
  const k = f.keyword.trim().toLowerCase().replace(/\s/g, "");
  if (
    k &&
    ![t.maHoaDon, t.tenNguoiDung, t.soDienThoai].some((v) => v?.toLowerCase().replace(/\s/g, "").includes(k))
  )
    return false;
  if (f.maVacXin && String(t.maVacXin) !== f.maVacXin) return false;
  const day = t.ngayGiaoDich.slice(0, 10);
  if (f.tuNgay && day < f.tuNgay) return false;
  if (f.denNgay && day > f.denNgay) return false;
  return true;
}

interface TransactionListProps {
  transactions: GiaoDichKhachHangResponse[];
  vaccines: VacXinResponse[];
}

export function TransactionList({ transactions: initial, vaccines }: TransactionListProps) {
  const [transactions, setTransactions] = useState(initial);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [pendingDelete, setPendingDelete] = useState<GiaoDichKhachHangResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const today = useTodayIso();

  const setFilter = useCallback(
    <K extends keyof Filters>(field: K, value: Filters[K]) => setFilters((prev) => ({ ...prev, [field]: value })),
    [],
  );
  const applyDefaultTo = useCallback((value: string) => setFilter("denNgay", value), [setFilter]);
  useDefaultToday(filters.denNgay, applyDefaultTo);

  const defaults: Filters = { ...emptyFilters, denNgay: today ?? "" };
  const isDefault = (Object.keys(defaults) as (keyof Filters)[]).every((k) => filters[k] === defaults[k]);

  const visible = useMemo(
    () =>
      transactions
        .filter((t) => matches(t, filters))
        .sort((a, b) => b.ngayGiaoDich.localeCompare(a.ngayGiaoDich) || b.maGiaoDich - a.maGiaoDich),
    [transactions, filters],
  );
  const total = visible.reduce((sum, t) => sum + t.gia, 0);
  const doses = visible.reduce((sum, t) => sum + t.soLuong, 0);

  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    const result = await deleteCustomerTransactionAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) return;
    setTransactions((prev) => prev.filter((t) => t.maGiaoDich !== pendingDelete.maGiaoDich));
    setNotice(`Đã xóa giao dịch ${pendingDelete.maHoaDon} của ${pendingDelete.tenNguoiDung}.`);
    setPendingDelete(null);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-64 sm:flex-1">
            <TextField
              id="gd-tu-khoa"
              label="Tìm giao dịch"
              icon="search"
              placeholder="Mã hóa đơn, họ tên hoặc số điện thoại"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-56">
            <SelectField
              id="gd-vac-xin"
              label="Vắc xin"
              placeholder="Tất cả vắc xin"
              options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
              value={filters.maVacXin}
              onChange={(e) => setFilter("maVacXin", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="gd-tu-ngay"
              label="Từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="gd-den-ngay"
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
            <strong className="text-slate-900">{visible.length}</strong> giao dịch ·{" "}
            <strong className="text-slate-900">{formatNumber(doses)}</strong> liều · tổng thu{" "}
            <strong className="tabular-nums text-teal-800">{formatCurrency(total)}</strong>
          </p>
          <ResetFiltersButton onClick={() => setFilters(defaults)} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Hóa đơn</th>
                <th className="px-3 py-3 font-semibold">Khách hàng</th>
                <th className="px-3 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 text-right font-semibold">Số lượng</th>
                <th className="px-3 py-3 text-right font-semibold">Đơn giá</th>
                <th className="px-3 py-3 text-right font-semibold">Tổng tiền</th>
                <th className="px-3 py-3 font-semibold">Thu ngân</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((t) => (
                <tr key={t.maGiaoDich} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <Link
                      href={`/customer-transactions/${t.maGiaoDich}`}
                      className="font-medium tabular-nums text-slate-900 hover:text-teal-700"
                    >
                      {t.maHoaDon}
                    </Link>
                    <p className="text-xs tabular-nums text-slate-500">{formatDateTime(t.ngayGiaoDich)}</p>
                  </td>
                  <td className="px-3 py-3">
                    <Link href={`/customers/${t.maNguoiDung}`} className="font-medium text-slate-800 hover:text-teal-700">
                      {t.tenNguoiDung}
                    </Link>
                    <p className="text-xs tabular-nums text-slate-500">{t.soDienThoai ?? `KH-${t.maNguoiDung}`}</p>
                  </td>
                  <td className="px-3 py-3 text-slate-700">{t.tenVacXin}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                    {formatNumber(t.soLuong)} {t.donViTinh?.toLowerCase() ?? "liều"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-700">
                    {formatCurrency(t.donGia)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums text-slate-900">
                    {formatCurrency(t.gia)}
                  </td>
                  <td className="px-3 py-3 text-slate-600">{t.tenNhanVien ?? "—"}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/customer-transactions/${t.maGiaoDich}`} className={iconButton} title="Xem biên lai">
                        <Icon name="receipt" className="size-4.5" />
                        <span className="sr-only">Xem biên lai</span>
                      </Link>
                      <Link
                        href={`/customer-transactions/${t.maGiaoDich}/edit`}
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
        {visible.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="receipt" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có giao dịch phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi từ khóa hoặc khoảng ngày.</p>
          </div>
        )}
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
          Hóa đơn <strong>{pendingDelete?.maHoaDon}</strong> ({formatCurrency(pendingDelete?.gia)}) của{" "}
          {pendingDelete?.tenNguoiDung} sẽ bị xóa khỏi sổ thu và không còn tính vào doanh thu.
        </p>
      </ConfirmDialog>
    </div>
  );
}
