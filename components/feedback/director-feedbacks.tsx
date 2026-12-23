"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { compactFieldClass, FieldRow, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import type { LoaiPhanHoiResponse, PhanHoiCapCaoResponse } from "@/lib/feedback";
import { formatDateTime } from "@/lib/format";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";

interface Filters {
  keyword: string;
  maLoaiPhanHoi: string;
  tuNgay: string;
  denNgay: string;
}

const emptyFilters: Filters = { keyword: "", maLoaiPhanHoi: "", tuNgay: "", denNgay: "" };

interface DirectorFeedbacksProps {
  feedbacks: PhanHoiCapCaoResponse[];
  types: LoaiPhanHoiResponse[];
}

export function DirectorFeedbacks({ feedbacks, types }: DirectorFeedbacksProps) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const today = useTodayIso();
  const setFilter = useCallback(
    <K extends keyof Filters>(field: K, value: Filters[K]) => setFilters((prev) => ({ ...prev, [field]: value })),
    [],
  );
  const applyDefaultTo = useCallback((value: string) => setFilter("denNgay", value), [setFilter]);
  useDefaultToday(filters.denNgay, applyDefaultTo);
  const defaults: Filters = { ...emptyFilters, denNgay: today ?? "" };
  const isDefault = (Object.keys(defaults) as (keyof Filters)[]).every((k) => filters[k] === defaults[k]);

  const typeOptions = useMemo(() => {
    const options = types.map((t) => ({ value: String(t.maLoaiPhanHoi), label: t.tenPhanHoi }));
    for (const f of feedbacks)
      if (!options.some((o) => o.value === String(f.maLoaiPhanHoi)))
        options.push({ value: String(f.maLoaiPhanHoi), label: `${f.tenLoaiPhanHoi} (đã xóa)` });
    return options;
  }, [types, feedbacks]);

  const visible = useMemo(() => {
    const k = filters.keyword.trim().toLowerCase().replace(/\s/g, "");
    return feedbacks
      .filter((f) => {
        if (
          k &&
          ![f.tenNguoiDung, f.soDienThoai, f.noiDung].some((v) => v?.toLowerCase().replace(/\s/g, "").includes(k))
        )
          return false;
        if (filters.maLoaiPhanHoi && String(f.maLoaiPhanHoi) !== filters.maLoaiPhanHoi) return false;
        const day = f.ngayGui.slice(0, 10);
        if (filters.tuNgay && day < filters.tuNgay) return false;
        if (filters.denNgay && day > filters.denNgay) return false;
        return true;
      })
      .sort((a, b) => b.ngayGui.localeCompare(a.ngayGui));
  }, [feedbacks, filters]);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-64 sm:flex-1">
            <TextField
              id="gy-tu-khoa"
              label="Tìm góp ý"
              icon="search"
              placeholder="Họ tên, số điện thoại, nội dung"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-56">
            <SelectField
              id="gy-loai"
              label="Loại phản hồi"
              placeholder="Tất cả loại"
              options={typeOptions}
              value={filters.maLoaiPhanHoi}
              onChange={(e) => setFilter("maLoaiPhanHoi", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="gy-tu-ngay"
              label="Gửi từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="gy-den-ngay"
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
            <strong className="text-slate-900">{visible.length}</strong> góp ý gửi ban giám đốc
          </p>
          <ResetFiltersButton onClick={() => setFilters(defaults)} disabled={isDefault} />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <ul className="divide-y divide-slate-100">
          {visible.map((f) => (
            <li key={f.maPhanHoiCapCao} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Icon name="messageHeart" className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-600/20">
                    {f.tenLoaiPhanHoi}
                  </span>
                  <Link href={`/customers/${f.maNguoiDung}`} className="text-sm font-medium text-slate-900 hover:text-teal-700">
                    {f.tenNguoiDung}
                  </Link>
                  <span className="text-xs tabular-nums text-slate-500">
                    {[f.soDienThoai, f.email].filter(Boolean).join(" · ")}
                  </span>
                </div>
                <p className="mt-1.5 whitespace-pre-line text-slate-700">{f.noiDung}</p>
              </div>
              <p className="shrink-0 text-xs tabular-nums text-slate-500">{formatDateTime(f.ngayGui)}</p>
            </li>
          ))}
        </ul>
        {visible.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="message" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có góp ý phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi loại phản hồi hoặc khoảng ngày.</p>
          </div>
        )}
      </section>
    </div>
  );
}
