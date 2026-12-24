"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import { deleteCustomerAction } from "@/lib/api/staff-people-actions";
import { formatAge, formatDate, GENDER_LABELS, getInitials } from "@/lib/format";
import type { NguoiDungResponse } from "@/lib/types";
import { useTodayIso } from "@/lib/use-today";

type AccountFilter = "" | "CO" | "CHUA";

interface Filters {
  keyword: string;
  taiKhoan: AccountFilter;
}

const emptyFilters: Filters = { keyword: "", taiKhoan: "" };

function matches(c: NguoiDungResponse, f: Filters) {
  const k = f.keyword.trim().toLowerCase();
  if (
    k &&
    String(c.maNguoiDung) !== k.replace(/^kh-/, "") &&
    ![c.hoTen, c.soDienThoai, c.email, c.tenDangNhap, c.nguoiGiamHo].some((v) => v?.toLowerCase().includes(k))
  )
    return false;
  if (f.taiKhoan === "CO" && c.maTaiKhoan == null) return false;
  if (f.taiKhoan === "CHUA" && c.maTaiKhoan != null) return false;
  return true;
}

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800";

interface CustomerListProps {
  customers: NguoiDungResponse[];
  canDelete: boolean;
}

export function CustomerList({ customers: initial, canDelete }: CustomerListProps) {
  const [customers, setCustomers] = useState(initial);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [pendingDelete, setPendingDelete] = useState<NguoiDungResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const today = useTodayIso();
  const visible = useMemo(() => customers.filter((c) => matches(c, filters)), [customers, filters]);
  const withAccount = customers.filter((c) => c.maTaiKhoan != null).length;
  const setFilter = <K extends keyof Filters>(field: K, value: Filters[K]) =>
    setFilters((prev) => ({ ...prev, [field]: value }));
  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteCustomerAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error.message);
      return;
    }
    setCustomers((prev) => prev.filter((c) => c.maNguoiDung !== pendingDelete.maNguoiDung));
    setNotice(`Đã xóa khách hàng "${pendingDelete.hoTen}".`);
    setPendingDelete(null);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
          <TextField
            id="kh-tu-khoa"
            label="Tìm khách hàng"
            icon="search"
            placeholder="Mã KH, họ tên, số điện thoại, email, tên đăng nhập, người giám hộ"
            value={filters.keyword}
            onChange={(e) => setFilter("keyword", e.target.value)}
          />
          <SelectField
            id="kh-tai-khoan"
            label="Tài khoản đăng nhập"
            placeholder="Tất cả"
            options={[
              { value: "CO", label: "Đã có tài khoản" },
              { value: "CHUA", label: "Chưa có tài khoản (tạo tại quầy)" },
            ]}
            value={filters.taiKhoan}
            onChange={(e) => setFilter("taiKhoan", e.target.value as AccountFilter)}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">{visible.length}</strong> khách hàng ·{" "}
            <strong className="text-slate-900">{withAccount}</strong> đã có tài khoản
          </p>
          <ResetFiltersButton
            onClick={() => setFilters(emptyFilters)}
            disabled={filters.keyword === "" && filters.taiKhoan === ""}
          />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Khách hàng</th>
                <th className="px-3 py-3 font-semibold">Tuổi</th>
                <th className="px-3 py-3 font-semibold">Điện thoại</th>
                <th className="px-3 py-3 font-semibold">Người giám hộ</th>
                <th className="px-3 py-3 font-semibold">Tài khoản</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((c) => (
                <tr key={c.maNguoiDung} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold text-white">
                        {getInitials(c.hoTen)}
                      </span>
                      <div className="min-w-0">
                        <Link href={`/customers/${c.maNguoiDung}`} className="font-medium text-slate-900 hover:text-teal-700">
                          {c.hoTen}
                        </Link>
                        <p className="text-xs text-slate-500">
                          KH-{c.maNguoiDung}
                          {c.gioiTinh && ` · ${GENDER_LABELS[c.gioiTinh]}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                    {formatAge(c.ngaySinh, today)}
                    <p className="text-xs tabular-nums text-slate-500">{formatDate(c.ngaySinh)}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{c.soDienThoai ?? "—"}</td>
                  <td className="max-w-52 px-3 py-3 text-slate-700">{c.nguoiGiamHo ?? "—"}</td>
                  <td className="px-3 py-3">
                    {c.maTaiKhoan != null ? (
                      <>
                        <p className="font-medium text-slate-800">@{c.tenDangNhap}</p>
                        <p className="text-xs text-slate-500">{c.email}</p>
                      </>
                    ) : (
                      <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/20">
                        Chưa có tài khoản
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/customers/${c.maNguoiDung}`} className={iconButton} title="Xem chi tiết">
                        <Icon name="eye" className="size-4.5" />
                        <span className="sr-only">Xem chi tiết</span>
                      </Link>
                      <Link href={`/customers/${c.maNguoiDung}/edit`} className={iconButton} title="Sửa thông tin">
                        <Icon name="pencil" className="size-4.5" />
                        <span className="sr-only">Sửa thông tin</span>
                      </Link>
                      {canDelete && (
                        <button
                          type="button"
                          className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                          title="Xóa khách hàng"
                          onClick={() => {
                            setNotice(null);
                            setDeleteError(null);
                            setPendingDelete(c);
                          }}
                        >
                          <Icon name="trash" className="size-4.5" />
                          <span className="sr-only">Xóa khách hàng</span>
                        </button>
                      )}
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
              <Icon name="users" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không tìm thấy khách hàng</p>
            <p className="mt-1 text-sm text-slate-500">Thử từ khóa khác hoặc bỏ bộ lọc tài khoản.</p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa khách hàng?"
        confirmLabel="Xóa khách hàng"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          <strong>{pendingDelete?.hoTen}</strong> (KH-{pendingDelete?.maNguoiDung}) sẽ bị xóa
          {pendingDelete?.maTaiKhoan != null && <> cùng tài khoản đăng nhập @{pendingDelete.tenDangNhap}</>}. Chỉ nên
          xóa khách hàng tạo nhầm, chưa có dữ liệu tiêm chủng.
        </p>
      </ConfirmDialog>
    </div>
  );
}
