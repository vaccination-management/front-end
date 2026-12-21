"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import { ACCOUNT_STATUS, getInitials, ROLE_BADGE, ROLE_LABELS } from "@/lib/format";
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

export function EmployeeList({ employees, roles }: { employees: NhanVienResponse[]; roles: VaiTroResponse[] }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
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

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Nhân viên</th>
                <th className="px-3 py-3 text-right font-semibold">CMND/CCCD</th>
                <th className="px-3 py-3 font-semibold">Vai trò</th>
                <th className="px-3 py-3 font-semibold">Email</th>
                <th className="px-3 py-3 font-semibold">Nơi ở</th>
                <th className="px-5 py-3 font-semibold">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((e) => (
                <tr key={e.maNhanVien} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold text-white">
                        {getInitials(e.hoTen)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">{e.hoTen}</p>
                        <p className="text-xs text-slate-500">
                          NV-{e.maNhanVien}
                          {e.tenDangNhap && ` · @${e.tenDangNhap}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">{e.cmnd}</td>
                  <td className="px-3 py-3">
                    {e.tenVaiTro && (
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ROLE_BADGE[e.tenVaiTro]}`}
                      >
                        {ROLE_LABELS[e.tenVaiTro]}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-slate-700">{e.email ?? "—"}</td>
                  <td className="max-w-56 px-3 py-3 text-slate-700">{e.diaChi}</td>
                  <td className="px-5 py-3">
                    {e.trangThai && (
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ACCOUNT_STATUS[e.trangThai].className}`}
                      >
                        {ACCOUNT_STATUS[e.trangThai].label}
                      </span>
                    )}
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
    </div>
  );
}
