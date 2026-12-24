"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import { ACCOUNT_STATUS, getInitials, ROLE_BADGE, ROLE_LABELS } from "@/lib/format";
import { deleteEmployeeAction } from "@/lib/api/staff-people-actions";
import type { NhanVienResponse, TrangThaiTaiKhoan, VaiTroResponse } from "@/lib/types";

interface Filters {
  keyword: string;
  vaiTro: string;
  trangThai: string;
}

const emptyFilters: Filters = { keyword: "", vaiTro: "", trangThai: "" };

function matches(employee: NhanVienResponse, filters: Filters) {
  const keyword = filters.keyword.trim().toLowerCase();
  if (
    keyword &&
    ![employee.hoTen, employee.cmnd, employee.tenDangNhap, employee.email].some((v) =>
      v?.toLowerCase().includes(keyword),
    )
  )
    return false;
  if (filters.vaiTro && employee.tenVaiTro !== filters.vaiTro) return false;
  if (filters.trangThai && employee.trangThai !== filters.trangThai) return false;
  return true;
}

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

interface EmployeeListProps {
  employees: NhanVienResponse[];
  roles: VaiTroResponse[];
  currentEmployeeId: number | null;
}

export function EmployeeList({ employees: initial, roles, currentEmployeeId }: EmployeeListProps) {
  const [employees, setEmployees] = useState(initial);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [pendingDelete, setPendingDelete] = useState<NhanVienResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteEmployeeAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error.message);
      return;
    }
    setEmployees((prev) => prev.filter((e) => e.maNhanVien !== pendingDelete.maNhanVien));
    setNotice(`Đã xóa nhân viên "${pendingDelete.hoTen}" cùng tài khoản đăng nhập.`);
    setPendingDelete(null);
  }
  const visible = useMemo(() => employees.filter((e) => matches(e, filters)), [employees, filters]);
  const setFilter = (field: keyof Filters, value: string) => setFilters((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <TextField
            id="loc-nhan-vien"
            label="Tìm kiếm"
            icon="search"
            placeholder="Họ tên, CMND/CCCD, tên đăng nhập, email"
            value={filters.keyword}
            onChange={(e) => setFilter("keyword", e.target.value)}
          />
          <SelectField
            id="loc-vai-tro"
            label="Vai trò"
            placeholder="Tất cả vai trò"
            options={roles.map((r) => ({ value: r.tenVaiTro, label: ROLE_LABELS[r.tenVaiTro] }))}
            value={filters.vaiTro}
            onChange={(e) => setFilter("vaiTro", e.target.value)}
          />
          <SelectField
            id="loc-trang-thai"
            label="Trạng thái tài khoản"
            placeholder="Tất cả trạng thái"
            options={(Object.keys(ACCOUNT_STATUS) as TrangThaiTaiKhoan[]).map((s) => ({
              value: s,
              label: ACCOUNT_STATUS[s].label,
            }))}
            value={filters.trangThai}
            onChange={(e) => setFilter("trangThai", e.target.value)}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">{visible.length}</strong> nhân viên
          </p>
          <ResetFiltersButton
            onClick={() => setFilters(emptyFilters)}
            disabled={(Object.keys(emptyFilters) as (keyof Filters)[]).every((k) => filters[k] === emptyFilters[k])}
          />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Nhân viên</th>
                <th className="px-3 py-3 text-right font-semibold">CMND/CCCD</th>
                <th className="px-3 py-3 font-semibold">Vai trò</th>
                <th className="px-3 py-3 font-semibold">Email</th>
                <th className="hidden px-3 py-3 font-semibold 2xl:table-cell">Nơi ở</th>
                <th className="px-3 py-3 font-semibold">Trạng thái</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((e) => (
                <tr key={e.maNhanVien} className="transition hover:bg-slate-50/70">
                  <td className="min-w-48 px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold text-white">
                        {getInitials(e.hoTen)}
                      </span>
                      <div className="min-w-0">
                        <Link href={`/employees/${e.maNhanVien}`} className="font-medium text-slate-900 hover:text-teal-700">
                          {e.hoTen}
                        </Link>
                        <p className="text-xs text-slate-500">
                          NV-{e.maNhanVien}
                          {e.tenDangNhap && ` · @${e.tenDangNhap}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-700">{e.cmnd}</td>
                  <td className="px-3 py-3">
                    {e.tenVaiTro && (
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ROLE_BADGE[e.tenVaiTro]}`}
                      >
                        {ROLE_LABELS[e.tenVaiTro]}
                      </span>
                    )}
                  </td>
                  <td className="min-w-44 max-w-72 px-3 py-3 text-slate-700 [overflow-wrap:anywhere]">{e.email ?? "—"}</td>
                  <td className="hidden min-w-40 max-w-64 px-3 py-3 text-slate-700 2xl:table-cell">{e.diaChi}</td>
                  <td className="px-3 py-3">
                    {e.trangThai && (
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ACCOUNT_STATUS[e.trangThai].className}`}
                      >
                        {ACCOUNT_STATUS[e.trangThai].label}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/employees/${e.maNhanVien}`} className={iconButton} title="Xem chi tiết">
                        <Icon name="eye" className="size-4.5" />
                        <span className="sr-only">Xem chi tiết</span>
                      </Link>
                      <Link href={`/employees/${e.maNhanVien}/edit`} className={iconButton} title="Sửa hồ sơ">
                        <Icon name="pencil" className="size-4.5" />
                        <span className="sr-only">Sửa hồ sơ</span>
                      </Link>
                      <button
                        type="button"
                        className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                        disabled={e.maNhanVien === currentEmployeeId}
                        title={
                          e.maNhanVien === currentEmployeeId
                            ? "Không thể xóa hồ sơ nhân viên của chính mình"
                            : "Xóa nhân viên"
                        }
                        onClick={() => {
                          setNotice(null);
                          setDeleteError(null);
                          setPendingDelete(e);
                        }}
                      >
                        <Icon name="trash" className="size-4.5" />
                        <span className="sr-only">Xóa nhân viên</span>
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
              <Icon name="users" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không tìm thấy nhân viên</p>
            <p className="mt-1 text-sm text-slate-500">Thử thay đổi từ khóa hoặc bộ lọc.</p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa nhân viên?"
        confirmLabel="Xóa nhân viên"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Hồ sơ và tài khoản <strong>@{pendingDelete?.tenDangNhap}</strong> của <strong>{pendingDelete?.hoTen}</strong>{" "}
          sẽ bị xóa, nhân viên bị đăng xuất khỏi mọi thiết bị. Dữ liệu do nhân viên thực hiện vẫn được giữ.
        </p>
      </ConfirmDialog>
    </div>
  );
}
