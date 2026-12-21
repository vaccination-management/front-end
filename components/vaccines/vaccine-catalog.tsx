"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { CheckboxField, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import type { VacXinResponse } from "@/lib/types";
import { VaccineCard } from "./vaccine-card";

interface Filters {
  keyword: string;
  loaiVacXin: string;
  nuocSanXuat: string;
  doTuoi: string;
  conHang: boolean;
}

const emptyFilters: Filters = { keyword: "", loaiVacXin: "", nuocSanXuat: "", doTuoi: "", conHang: false };

const ageGroups: { value: string; label: string; test: (age: string) => boolean }[] = [
  { value: "newborn", label: "Trẻ sơ sinh", test: (a) => a.includes("sơ sinh") },
  { value: "infant", label: "Trẻ dưới 2 tuổi", test: (a) => /sơ sinh|tuần|tháng/.test(a) },
  {
    value: "older",
    label: "Trẻ lớn & người lớn",
    test: (a) => a.startsWith("từ") || (a.includes("tuổi") && !/tuần|tháng/.test(a)),
  },
];

function distinct(values: (string | null)[]) {
  return [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b, "vi"));
}

function matches(v: VacXinResponse, f: Filters) {
  const k = f.keyword.trim().toLowerCase();
  if (k && ![v.tenVacXin, v.loaiVacXin, v.phongTriBenh].some((x) => x?.toLowerCase().includes(k))) return false;
  if (f.loaiVacXin && v.loaiVacXin !== f.loaiVacXin) return false;
  if (f.nuocSanXuat && v.nuocSanXuat !== f.nuocSanXuat) return false;
  const ageGroup = ageGroups.find((g) => g.value === f.doTuoi);
  if (ageGroup && !ageGroup.test(v.doTuoiTiemChung?.toLowerCase() ?? "")) return false;
  if (f.conHang && v.tinhTrang !== "CON_HANG") return false;
  return true;
}

export function VaccineCatalog({ vaccines }: { vaccines: VacXinResponse[] }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const types = useMemo(() => distinct(vaccines.map((v) => v.loaiVacXin)), [vaccines]);
  const countries = useMemo(() => distinct(vaccines.map((v) => v.nuocSanXuat)), [vaccines]);
  const visible = useMemo(() => vaccines.filter((v) => matches(v, filters)), [vaccines, filters]);
  const setFilter = <K extends keyof Filters>(field: K, value: Filters[K]) =>
    setFilters((prev) => ({ ...prev, [field]: value }));
  const isDefault = (Object.keys(emptyFilters) as (keyof Filters)[]).every((k) => filters[k] === emptyFilters[k]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
          <TextField
            id="vx-tu-khoa"
            label="Tìm vắc xin"
            icon="search"
            placeholder="Tên vắc xin, bệnh cần phòng..."
            value={filters.keyword}
            onChange={(e) => setFilter("keyword", e.target.value)}
          />
          <SelectField
            id="vx-loai"
            label="Loại vắc xin"
            placeholder="Tất cả loại"
            options={types.map((t) => ({ value: t, label: t }))}
            value={filters.loaiVacXin}
            onChange={(e) => setFilter("loaiVacXin", e.target.value)}
          />
          <SelectField
            id="vx-nuoc"
            label="Nước sản xuất"
            placeholder="Tất cả"
            options={countries.map((c) => ({ value: c, label: c }))}
            value={filters.nuocSanXuat}
            onChange={(e) => setFilter("nuocSanXuat", e.target.value)}
          />
          <SelectField
            id="vx-do-tuoi"
            label="Độ tuổi"
            placeholder="Mọi lứa tuổi"
            options={ageGroups.map(({ value, label }) => ({ value, label }))}
            value={filters.doTuoi}
            onChange={(e) => setFilter("doTuoi", e.target.value)}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p className="text-slate-600">
              <strong className="text-slate-900">{visible.length}</strong> vắc xin
            </p>
            <CheckboxField id="vx-con-hang" checked={filters.conHang} onChange={(checked) => setFilter("conHang", checked)}>
              Chỉ hiện vắc xin còn hàng
            </CheckboxField>
          </div>
          <ResetFiltersButton onClick={() => setFilters(emptyFilters)} disabled={isDefault} />
        </div>
      </section>

      {visible.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((v) => (
            <VaccineCard key={v.maVacXin} vaccine={v} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Icon name="vial" className="size-6" />
          </div>
          <p className="mt-3 font-medium text-slate-900">Không tìm thấy vắc xin phù hợp</p>
          <p className="mt-1 text-sm text-slate-500">Thử từ khóa khác hoặc bỏ bớt bộ lọc.</p>
        </div>
      )}
    </div>
  );
}
