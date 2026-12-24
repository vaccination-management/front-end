"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { StatusBadge } from "@/components/dashboard/widgets";
import { Icon } from "@/components/icon";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  FormSuccess,
  ResetFiltersButton,
  SelectField,
  TextField,
} from "@/components/ui/form-field";
import { formatCurrency, formatDateTime, REGISTRATION_STATUS } from "@/lib/format";
import { confirmRegistrationAction } from "@/lib/api/staff-schedules-actions";
import type { DangKyTiemResponse, TrangThaiDangKy, VacXinResponse } from "@/lib/types";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";

interface Filters {
  keyword: string;
  trangThai: TrangThaiDangKy | "";
  maVacXin: string;
  tuNgay: string;
  denNgay: string;
}

const emptyFilters: Filters = { keyword: "", trangThai: "", maVacXin: "", tuNgay: "", denNgay: "" };
const statuses = Object.keys(REGISTRATION_STATUS) as TrangThaiDangKy[];

function matches(r: DangKyTiemResponse, f: Filters) {
  const k = f.keyword.trim().toLowerCase();
  if (k && ![r.tenNguoiDung, r.soDienThoai?.replace(/\s/g, "")].some((v) => v?.toLowerCase().includes(k.replace(/\s/g, ""))))
    return false;
  if (f.trangThai && r.trangThai !== f.trangThai) return false;
  if (f.maVacXin && String(r.maVacXin) !== f.maVacXin) return false;
  const day = r.ngayDangKy.slice(0, 10);
  if (f.tuNgay && day < f.tuNgay) return false;
  if (f.denNgay && day > f.denNgay) return false;
  return true;
}

interface RegistrationListProps {
  registrations: DangKyTiemResponse[];
  vaccines: VacXinResponse[];
}

export function RegistrationList({ registrations: initial, vaccines }: RegistrationListProps) {
  const [registrations, setRegistrations] = useState(initial);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const today = useTodayIso();

  const setFilter = useCallback(
    <K extends keyof Filters>(field: K, value: Filters[K]) => setFilters((prev) => ({ ...prev, [field]: value })),
    [],
  );
  const applyDefaultTo = useCallback((value: string) => setFilter("denNgay", value), [setFilter]);
  useDefaultToday(filters.denNgay, applyDefaultTo);

  const defaults: Filters = { ...emptyFilters, denNgay: today ?? "" };
  const isDefault = (Object.keys(defaults) as (keyof Filters)[]).every((k) => filters[k] === defaults[k]);

  const inRange = useMemo(
    () => registrations.filter((r) => matches(r, { ...filters, trangThai: "" })),
    [registrations, filters],
  );
  const visible = filters.trangThai ? inRange.filter((r) => r.trangThai === filters.trangThai) : inRange;
  const counts = statuses.reduce<Record<TrangThaiDangKy, number>>(
    (acc, s) => ({ ...acc, [s]: inRange.filter((r) => r.trangThai === s).length }),
    {} as Record<TrangThaiDangKy, number>,
  );

  async function confirm(reg: DangKyTiemResponse) {
    setBusyId(reg.maDangKy);
    setNotice(null);
    setError(null);
    const result = await confirmRegistrationAction(reg);
    setBusyId(null);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setRegistrations((prev) => prev.map((r) => (r.maDangKy === reg.maDangKy ? result.data : r)));
    setNotice(`Đã xác nhận đăng ký #${reg.maDangKy} của ${reg.tenNguoiDung}.`);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-64 sm:flex-1">
            <TextField
              id="dk-tu-khoa"
              label="Khách hàng"
              icon="search"
              placeholder="Họ tên hoặc số điện thoại"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-56">
            <SelectField
              id="dk-vac-xin"
              label="Vắc xin"
              placeholder="Tất cả vắc xin"
              options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
              value={filters.maVacXin}
              onChange={(e) => setFilter("maVacXin", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="dk-tu-ngay"
              label="Đăng ký từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="dk-den-ngay"
              label="Đến ngày"
              type="date"
              min={filters.tuNgay || undefined}
              value={filters.denNgay}
              onChange={(e) => setFilter("denNgay", e.target.value)}
            />
          </div>
        </FieldRow>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
            <button
              type="button"
              onClick={() => setFilter("trangThai", "")}
              aria-pressed={!filters.trangThai}
              className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset transition ${
                !filters.trangThai ? "bg-teal-700 text-white ring-teal-700" : "bg-white text-slate-600 ring-slate-300 hover:bg-slate-50"
              }`}
            >
              Tất cả <span className="tabular-nums">{inRange.length}</span>
            </button>
            {statuses.map((s) => {
              const active = filters.trangThai === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilter("trangThai", active ? "" : s)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset transition ${
                    active ? "bg-teal-700 text-white ring-teal-700" : REGISTRATION_STATUS[s].className
                  }`}
                >
                  {REGISTRATION_STATUS[s].label} <span className="tabular-nums">{counts[s]}</span>
                </button>
              );
            })}
          </div>
          <ResetFiltersButton onClick={() => setFilters(defaults)} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />
      <FormAlert message={error} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Khách hàng</th>
                <th className="px-3 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 font-semibold">Đợt tiêm</th>
                <th className="px-3 py-3 font-semibold">Ngày đăng ký</th>
                <th className="px-3 py-3 text-right font-semibold">Thành tiền</th>
                <th className="px-3 py-3 font-semibold">Trạng thái</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((r) => (
                <tr key={r.maDangKy} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <Link href={`/registrations/${r.maDangKy}`} className="font-medium text-slate-900 hover:text-teal-700">
                      {r.tenNguoiDung}
                    </Link>
                    <p className="whitespace-nowrap text-xs tabular-nums text-slate-500">
                      #{r.maDangKy} · {r.soDienThoai ?? "—"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-slate-900">{r.tenVacXin}</p>
                    <p className="text-xs text-slate-500">{r.soLuong} mũi</p>
                  </td>
                  <td className="px-3 py-3">
                    {r.thoiGianTiem ? (
                      <>
                        <p className="whitespace-nowrap tabular-nums text-slate-700">{formatDateTime(r.thoiGianTiem)}</p>
                        <p className="text-xs text-slate-500">{r.diaDiem}</p>
                      </>
                    ) : (
                      <span className="text-amber-700">Chưa chọn đợt tiêm</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-600">{formatDateTime(r.ngayDangKy)}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-slate-800">
                    {formatCurrency(r.thanhTien)}
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={r.trangThai} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      {r.trangThai === "CHO_XAC_NHAN" && (
                        <button
                          type="button"
                          onClick={() => confirm(r)}
                          disabled={busyId === r.maDangKy}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-teal-700 px-2.5 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
                        >
                          {busyId === r.maDangKy ? (
                            <Icon name="loader" className="size-3.5 animate-spin" />
                          ) : (
                            <Icon name="checkCircle" className="size-3.5" />
                          )}
                          Xác nhận
                        </button>
                      )}
                      <Link
                        href={`/registrations/${r.maDangKy}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Chi tiết
                        <Icon name="chevronRight" className="size-3.5" />
                      </Link>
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
              <Icon name="clipboardCheck" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có đăng ký phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi trạng thái hoặc mở rộng khoảng ngày đăng ký.</p>
          </div>
        )}
      </section>
    </div>
  );
}
