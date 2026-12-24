"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess, ResetFiltersButton, TextField } from "@/components/ui/form-field";
import { formatCurrency, formatNumber } from "@/lib/format";
import { deleteSupplierAction } from "@/lib/api/staff-inventory-actions";
import type { GiaoDichNhaCungCapResponse, NhaCungCapResponse } from "@/lib/suppliers";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800";

interface SupplierListProps {
  suppliers: NhaCungCapResponse[];
  transactions: GiaoDichNhaCungCapResponse[];
  canManage: boolean;
}

export function SupplierList({ suppliers: initial, transactions, canManage }: SupplierListProps) {
  const [suppliers, setSuppliers] = useState(initial);
  const [keyword, setKeyword] = useState("");
  const [pendingDelete, setPendingDelete] = useState<NhaCungCapResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const stats = useMemo(() => {
    const map = new Map<number, { count: number; total: number; last: string | null }>();
    for (const t of transactions) {
      const cur = map.get(t.maNhaCungCap) ?? { count: 0, total: 0, last: null };
      map.set(t.maNhaCungCap, {
        count: cur.count + 1,
        total: cur.total + t.gia,
        last: !cur.last || t.ngayGiaoDich > cur.last ? t.ngayGiaoDich : cur.last,
      });
    }
    return map;
  }, [transactions]);

  const visible = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    if (!k) return suppliers;
    return suppliers.filter((s) => [s.tenNhaCungCap, s.soDienThoai, s.email, s.diaChi].some((v) => v?.toLowerCase().includes(k)));
  }, [suppliers, keyword]);

  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    const result = await deleteSupplierAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) return;
    setSuppliers((prev) => prev.filter((s) => s.maNhaCungCap !== pendingDelete.maNhaCungCap));
    setNotice(`Đã xóa nhà cung cấp "${pendingDelete.tenNhaCungCap}". Các giao dịch cũ vẫn được giữ nguyên.`);
    setPendingDelete(null);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="max-w-xl">
          <TextField
            id="ncc-tu-khoa"
            label="Tìm nhà cung cấp"
            icon="search"
            placeholder="Tên, số điện thoại, email, địa chỉ"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">{visible.length}</strong> nhà cung cấp
          </p>
          <ResetFiltersButton onClick={() => setKeyword("")} disabled={!keyword} />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Nhà cung cấp</th>
                <th className="px-3 py-3 font-semibold">Liên hệ</th>
                <th className="px-3 py-3 font-semibold">Địa chỉ</th>
                <th className="px-3 py-3 text-right font-semibold">Số giao dịch</th>
                <th className="px-3 py-3 text-right font-semibold">Tổng giá trị nhập</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((s) => {
                const stat = stats.get(s.maNhaCungCap);
                return (
                  <tr key={s.maNhaCungCap} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <Link href={`/suppliers/${s.maNhaCungCap}`} className="font-medium text-slate-900 hover:text-teal-700">
                        {s.tenNhaCungCap}
                      </Link>
                      <p className="text-xs text-slate-500">NCC-{s.maNhaCungCap}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="whitespace-nowrap tabular-nums text-slate-700">{s.soDienThoai ?? "—"}</p>
                      {s.email && <p className="text-xs text-slate-500">{s.email}</p>}
                    </td>
                    <td className="max-w-64 px-3 py-3 text-slate-700">{s.diaChi ?? "—"}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-800">{formatNumber(stat?.count ?? 0)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-slate-900">
                      {formatCurrency(stat?.total ?? 0)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Link href={`/suppliers/${s.maNhaCungCap}`} className={iconButton} title="Xem chi tiết">
                          <Icon name="eye" className="size-4.5" />
                          <span className="sr-only">Xem chi tiết</span>
                        </Link>
                        {canManage && (
                          <>
                            <Link href={`/suppliers/${s.maNhaCungCap}/edit`} className={iconButton} title="Sửa nhà cung cấp">
                              <Icon name="pencil" className="size-4.5" />
                              <span className="sr-only">Sửa nhà cung cấp</span>
                            </Link>
                            <button
                              type="button"
                              className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                              title="Xóa nhà cung cấp"
                              onClick={() => {
                                setNotice(null);
                                setPendingDelete(s);
                              }}
                            >
                              <Icon name="trash" className="size-4.5" />
                              <span className="sr-only">Xóa nhà cung cấp</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="truck" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không tìm thấy nhà cung cấp</p>
            <p className="mt-1 text-sm text-slate-500">Thử từ khóa khác.</p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa nhà cung cấp?"
        confirmLabel="Xóa nhà cung cấp"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          <strong>{pendingDelete?.tenNhaCungCap}</strong> sẽ bị ẩn khỏi danh sách. Các giao dịch nhập hàng cũ vẫn được giữ
          nguyên để tra cứu.
        </p>
      </ConfirmDialog>
    </div>
  );
}
