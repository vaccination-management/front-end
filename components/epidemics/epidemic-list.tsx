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
import { deleteEpidemicAction } from "@/lib/api/staff-care-actions";
import { formatDate, formatNumber } from "@/lib/format";
import type { ThongTinDichBenhResponse, VacXinResponse } from "@/lib/types";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800";

interface Filters {
  keyword: string;
  diaChi: string;
  maVacXinPhong: string;
  tuNgay: string;
  denNgay: string;
}

const emptyFilters: Filters = { keyword: "", diaChi: "", maVacXinPhong: "", tuNgay: "", denNgay: "" };

function matches(e: ThongTinDichBenhResponse, f: Filters) {
  const k = f.keyword.trim().toLowerCase();
  if (k && ![e.loaiBenhDich, e.diaChi, e.duongLayNhiem].some((v) => v?.toLowerCase().includes(k))) return false;
  const area = f.diaChi.trim().toLowerCase();
  if (area && !e.diaChi.toLowerCase().includes(area)) return false;
  if (f.maVacXinPhong && String(e.maVacXinPhong) !== f.maVacXinPhong) return false;
  if (f.tuNgay && e.thoiDiemKhaoSat < f.tuNgay) return false;
  if (f.denNgay && e.thoiDiemKhaoSat > f.denNgay) return false;
  return true;
}

interface EpidemicListProps {
  epidemics: ThongTinDichBenhResponse[];
  vaccines: VacXinResponse[];
  canManage: boolean;
}

export function EpidemicList({ epidemics: initial, vaccines, canManage }: EpidemicListProps) {
  const [epidemics, setEpidemics] = useState(initial);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [pendingDelete, setPendingDelete] = useState<ThongTinDichBenhResponse | null>(null);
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
      epidemics
        .filter((e) => matches(e, filters))
        .sort((a, b) => b.thoiDiemKhaoSat.localeCompare(a.thoiDiemKhaoSat) || b.maDichBenh - a.maDichBenh),
    [epidemics, filters],
  );
  const totalCases = visible.reduce((sum, e) => sum + (e.soNguoiBiNhiem ?? 0), 0);
  const withoutVaccine = visible.filter((e) => e.maVacXinPhong == null).length;

  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    const result = await deleteEpidemicAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) return;
    setEpidemics((prev) => prev.filter((e) => e.maDichBenh !== pendingDelete.maDichBenh));
    setNotice(`Đã xóa thông tin dịch "${pendingDelete.loaiBenhDich}" tại ${pendingDelete.diaChi}.`);
    setPendingDelete(null);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-64 sm:flex-1">
            <TextField
              id="db-tu-khoa"
              label="Tìm kiếm"
              icon="search"
              placeholder="Loại bệnh, khu vực, đường lây nhiễm"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-56">
            <TextField
              id="db-khu-vuc"
              label="Khu vực"
              icon="mapPin"
              placeholder="vd: TP.HCM"
              value={filters.diaChi}
              onChange={(e) => setFilter("diaChi", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-56">
            <SelectField
              id="db-vac-xin"
              label="Vắc xin phòng"
              placeholder="Tất cả vắc xin"
              options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
              value={filters.maVacXinPhong}
              onChange={(e) => setFilter("maVacXinPhong", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="db-tu-ngay"
              label="Khảo sát từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="db-den-ngay"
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
            <strong className="text-slate-900">{visible.length}</strong> đợt khảo sát ·{" "}
            <strong className="text-slate-900">{formatNumber(totalCases)}</strong> ca ghi nhận
            {withoutVaccine > 0 && (
              <>
                {" "}
                · <strong className="text-rose-700">{withoutVaccine}</strong> chưa có vắc xin phòng
              </>
            )}
          </p>
          <ResetFiltersButton onClick={() => setFilters(defaults)} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Loại bệnh dịch</th>
                <th className="px-3 py-3 font-semibold">Khu vực</th>
                <th className="px-3 py-3 font-semibold">Ngày khảo sát</th>
                <th className="px-3 py-3 text-right font-semibold">Số ca nhiễm</th>
                <th className="px-3 py-3 font-semibold">Đường lây nhiễm</th>
                <th className="px-3 py-3 font-semibold">Vắc xin phòng</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((e) => (
                <tr key={e.maDichBenh} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <Link href={`/epidemics/${e.maDichBenh}`} className="font-medium text-slate-900 hover:text-teal-700">
                      {e.loaiBenhDich}
                    </Link>
                    <p className="text-xs text-slate-500">DB-{e.maDichBenh}</p>
                  </td>
                  <td className="max-w-56 px-3 py-3 text-slate-700">{e.diaChi}</td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                    {formatDate(e.thoiDiemKhaoSat)}
                  </td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">
                    {e.soNguoiBiNhiem != null ? formatNumber(e.soNguoiBiNhiem) : "—"}
                  </td>
                  <td className="max-w-56 px-3 py-3 text-slate-600">{e.duongLayNhiem ?? "—"}</td>
                  <td className="px-3 py-3">
                    {e.tenVacXinPhong ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800 ring-1 ring-inset ring-teal-600/20">
                        <Icon name="vial" className="size-3.5" />
                        {e.tenVacXinPhong}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500">Chưa có tại trung tâm</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/epidemics/${e.maDichBenh}`} className={iconButton} title="Xem chi tiết">
                        <Icon name="eye" className="size-4.5" />
                        <span className="sr-only">Xem chi tiết</span>
                      </Link>
                      {canManage && (
                        <>
                          <Link href={`/epidemics/${e.maDichBenh}/edit`} className={iconButton} title="Sửa thông tin">
                            <Icon name="pencil" className="size-4.5" />
                            <span className="sr-only">Sửa thông tin</span>
                          </Link>
                          <button
                            type="button"
                            className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                            title="Xóa thông tin"
                            onClick={() => {
                              setNotice(null);
                              setPendingDelete(e);
                            }}
                          >
                            <Icon name="trash" className="size-4.5" />
                            <span className="sr-only">Xóa thông tin</span>
                          </button>
                        </>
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
              <Icon name="virus" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có thông tin dịch bệnh phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi khu vực hoặc khoảng ngày khảo sát.</p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa thông tin dịch bệnh?"
        confirmLabel="Xóa thông tin"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Đợt khảo sát <strong>{pendingDelete?.loaiBenhDich}</strong> tại {pendingDelete?.diaChi} sẽ bị ẩn khỏi trang
          quản trị và trang chủ.
        </p>
      </ConfirmDialog>
    </div>
  );
}
