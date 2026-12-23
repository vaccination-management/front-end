"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { compactFieldClass, FieldRow, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import type { PhanHoiSauTiemResponse } from "@/lib/feedback";
import { formatDateTime } from "@/lib/format";
import type { VacXinResponse } from "@/lib/types";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";

interface Filters {
  keyword: string;
  maVacXin: string;
  maLoKho: string;
  tuNgay: string;
  denNgay: string;
}

const emptyFilters: Filters = { keyword: "", maVacXin: "", maLoKho: "", tuNgay: "", denNgay: "" };

interface PostVaccinationFeedbacksProps {
  feedbacks: PhanHoiSauTiemResponse[];
  vaccines: VacXinResponse[];
}

export function PostVaccinationFeedbacks({ feedbacks, vaccines }: PostVaccinationFeedbacksProps) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [expanded, setExpanded] = useState<number | null>(null);
  const today = useTodayIso();

  const setFilter = useCallback(
    <K extends keyof Filters>(field: K, value: Filters[K]) => setFilters((prev) => ({ ...prev, [field]: value })),
    [],
  );
  const applyDefaultTo = useCallback((value: string) => setFilter("denNgay", value), [setFilter]);
  useDefaultToday(filters.denNgay, applyDefaultTo);
  const defaults: Filters = { ...emptyFilters, denNgay: today ?? "" };
  const isDefault = (Object.keys(defaults) as (keyof Filters)[]).every((k) => filters[k] === defaults[k]);

  const lots = useMemo(() => {
    const map = new Map<number, { soLo: string; tenVacXin: string; maVacXin: number; count: number }>();
    for (const f of feedbacks) {
      if (f.maLoKho == null || !f.soLo) continue;
      const cur = map.get(f.maLoKho);
      map.set(f.maLoKho, { soLo: f.soLo, tenVacXin: f.tenVacXin, maVacXin: f.maVacXin, count: (cur?.count ?? 0) + 1 });
    }
    return [...map.entries()].map(([maLoKho, l]) => ({ maLoKho, ...l })).sort((a, b) => b.count - a.count);
  }, [feedbacks]);

  const visible = useMemo(() => {
    const k = filters.keyword.trim().toLowerCase().replace(/\s/g, "");
    return feedbacks
      .filter((f) => {
        if (
          k &&
          ![f.tenNguoiDung, f.soDienThoai, f.ketQuaTrieuChung].some((v) =>
            v?.toLowerCase().replace(/\s/g, "").includes(k),
          )
        )
          return false;
        if (filters.maVacXin && String(f.maVacXin) !== filters.maVacXin) return false;
        if (filters.maLoKho && String(f.maLoKho) !== filters.maLoKho) return false;
        const day = f.ngayGui.slice(0, 10);
        if (filters.tuNgay && day < filters.tuNgay) return false;
        if (filters.denNgay && day > filters.denNgay) return false;
        return true;
      })
      .sort((a, b) => b.ngayGui.localeCompare(a.ngayGui));
  }, [feedbacks, filters]);

  const lotOptions = lots
    .filter((l) => !filters.maVacXin || String(l.maVacXin) === filters.maVacXin)
    .map((l) => ({ value: String(l.maLoKho), label: `${l.soLo} · ${l.tenVacXin}` }));
  const topLot = lots[0];

  return (
    <div className="space-y-4">
      {topLot && topLot.count > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span className="flex items-start gap-2">
            <Icon name="alertTriangle" className="mt-0.5 size-4 shrink-0" />
            <span>
              Lô <strong>{topLot.soLo}</strong> ({topLot.tenVacXin}) có <strong>{topLot.count}</strong> phản hồi sau tiêm,
              nhiều nhất trong các lô.
            </span>
          </span>
          <button
            type="button"
            className="font-semibold text-amber-900 underline-offset-2 hover:underline"
            onClick={() => setFilters({ ...defaults, maLoKho: String(topLot.maLoKho) })}
          >
            Truy vết lô này
          </button>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-64 sm:flex-1">
            <TextField
              id="ph-tu-khoa"
              label="Tìm phản hồi"
              icon="search"
              placeholder="Họ tên, số điện thoại, triệu chứng"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-52">
            <SelectField
              id="ph-vac-xin"
              label="Vắc xin"
              placeholder="Tất cả vắc xin"
              options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
              value={filters.maVacXin}
              onChange={(e) => setFilters((prev) => ({ ...prev, maVacXin: e.target.value, maLoKho: "" }))}
            />
          </div>
          <div className="w-full sm:w-56">
            <SelectField
              id="ph-lo"
              label="Lô vắc xin"
              placeholder="Tất cả lô"
              options={lotOptions}
              value={filters.maLoKho}
              onChange={(e) => setFilter("maLoKho", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="ph-tu-ngay"
              label="Gửi từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="ph-den-ngay"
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
            <strong className="text-slate-900">{visible.length}</strong> phản hồi sau tiêm
          </p>
          <ResetFiltersButton onClick={() => setFilters(defaults)} disabled={isDefault} />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Khách hàng</th>
                <th className="px-3 py-3 font-semibold">Vắc xin · lô</th>
                <th className="px-3 py-3 font-semibold">Mũi tiêm</th>
                <th className="px-3 py-3 font-semibold">Triệu chứng</th>
                <th className="px-5 py-3 text-right font-semibold">Ngày gửi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((f) => {
                const open = expanded === f.maPhanHoi;
                return (
                  <tr
                    key={f.maPhanHoi}
                    className="cursor-pointer align-top transition hover:bg-slate-50/70"
                    onClick={() => setExpanded(open ? null : f.maPhanHoi)}
                  >
                    <td className="px-5 py-3">
                      <Link
                        href={`/customers/${f.maNguoiDung}`}
                        className="font-medium text-slate-900 hover:text-teal-700"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {f.tenNguoiDung}
                      </Link>
                      <p className="text-xs tabular-nums text-slate-500">{f.soDienThoai ?? `KH-${f.maNguoiDung}`}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-slate-800">{f.tenVacXin}</p>
                      {f.soLo ? (
                        <button
                          type="button"
                          className="text-xs font-medium text-teal-700 hover:underline"
                          title="Lọc theo lô này"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFilters({ ...defaults, maLoKho: String(f.maLoKho) });
                          }}
                        >
                          Lô {f.soLo}
                        </button>
                      ) : (
                        <p className="text-xs text-slate-500">Không rõ lô</p>
                      )}
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      <p className="tabular-nums">{f.thoiGianTiem ? formatDateTime(f.thoiGianTiem) : "—"}</p>
                      <p className="text-xs text-slate-500">
                        {f.maChiTiet ? "Theo lịch sử tiêm" : "Khách tự khai"}
                        {f.nhanVienPhuTrach && ` · ${f.nhanVienPhuTrach}`}
                      </p>
                      {open && f.diaDiemTiem && <p className="mt-1 text-xs text-slate-500">{f.diaDiemTiem}</p>}
                    </td>
                    <td className="max-w-md px-3 py-3 text-slate-700">
                      <p className={open ? "whitespace-pre-line" : "line-clamp-2"}>{f.ketQuaTrieuChung}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right tabular-nums text-slate-600">
                      {formatDateTime(f.ngayGui)}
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
              <Icon name="messageHeart" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có phản hồi sau tiêm phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi vắc xin, lô hoặc khoảng ngày.</p>
          </div>
        )}
      </section>
    </div>
  );
}
