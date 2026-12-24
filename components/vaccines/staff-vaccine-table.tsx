"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { VacXinResponse } from "@/lib/types";
import { deleteVaccineAction } from "@/lib/api/staff-inventory-actions";
import { StockBadge } from "./vaccine-card";

interface Filters {
  keyword: string;
  loaiVacXin: string;
  tinhTrang: "" | "CON_HANG" | "HET_HANG";
}

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

const emptyFilters: Filters = { keyword: "", loaiVacXin: "", tinhTrang: "" };

function matches(v: VacXinResponse, f: Filters) {
  const k = f.keyword.trim().toLowerCase();
  if (
    k &&
    ![v.tenVacXin, v.loaiVacXin, v.phongTriBenh, v.nuocSanXuat, v.soGiayPhep].some((x) => x?.toLowerCase().includes(k))
  )
    return false;
  if (f.loaiVacXin && v.loaiVacXin !== f.loaiVacXin) return false;
  if (f.tinhTrang && v.tinhTrang !== f.tinhTrang) return false;
  return true;
}

interface StaffVaccineTableProps {
  vaccines: VacXinResponse[];
  canEdit: boolean;
  canDelete: boolean;
}

export function StaffVaccineTable({ vaccines: initial, canEdit, canDelete }: StaffVaccineTableProps) {
  const [vaccines, setVaccines] = useState(initial);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [pendingDelete, setPendingDelete] = useState<VacXinResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteVaccineAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error.message);
      return;
    }
    setVaccines((prev) => prev.filter((v) => v.maVacXin !== pendingDelete.maVacXin));
    setNotice(`Đã xóa vắc xin "${pendingDelete.tenVacXin}" khỏi danh mục.`);
    setPendingDelete(null);
  }
  const types = useMemo(
    () => [...new Set(vaccines.map((v) => v.loaiVacXin).filter((t): t is string => !!t))].sort((a, b) => a.localeCompare(b, "vi")),
    [vaccines],
  );
  const visible = useMemo(() => vaccines.filter((v) => matches(v, filters)), [vaccines, filters]);
  const setFilter = <K extends keyof Filters>(field: K, value: Filters[K]) =>
    setFilters((prev) => ({ ...prev, [field]: value }));
  const isDefault = filters.keyword === "" && filters.loaiVacXin === "" && filters.tinhTrang === "";
  const outOfStock = vaccines.filter((v) => v.tinhTrang === "HET_HANG").length;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <TextField
            id="nv-vx-tu-khoa"
            label="Tìm vắc xin"
            icon="search"
            placeholder="Tên, loại, bệnh phòng, nước sản xuất, số giấy phép"
            value={filters.keyword}
            onChange={(e) => setFilter("keyword", e.target.value)}
          />
          <SelectField
            id="nv-vx-loai"
            label="Loại vắc xin"
            placeholder="Tất cả loại"
            options={types.map((t) => ({ value: t, label: t }))}
            value={filters.loaiVacXin}
            onChange={(e) => setFilter("loaiVacXin", e.target.value)}
          />
          <SelectField
            id="nv-vx-tinh-trang"
            label="Tình trạng"
            placeholder="Tất cả"
            options={[
              { value: "CON_HANG", label: "Còn hàng" },
              { value: "HET_HANG", label: "Hết hàng" },
            ]}
            value={filters.tinhTrang}
            onChange={(e) => setFilter("tinhTrang", e.target.value as Filters["tinhTrang"])}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">{visible.length}</strong> vắc xin
            {outOfStock > 0 && (
              <>
                {" "}
                · <strong className="text-rose-700">{outOfStock}</strong> đang hết hàng
              </>
            )}
          </p>
          <ResetFiltersButton onClick={() => setFilters(emptyFilters)} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 font-semibold">Phòng bệnh</th>
                <th className="px-3 py-3 font-semibold">Độ tuổi tiêm chủng</th>
                <th className="px-3 py-3 font-semibold">Hàm lượng / giấy phép</th>
                <th className="px-3 py-3 text-right font-semibold">Giá bán</th>
                <th className="px-3 py-3 text-right font-semibold">Tồn kho</th>
                <th className="px-3 py-3 font-semibold">Tình trạng</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((v) => (
                <tr key={v.maVacXin} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <p className="whitespace-nowrap font-medium text-slate-900">{v.tenVacXin}</p>
                    <p className="whitespace-nowrap text-xs text-slate-500">
                      {v.loaiVacXin}
                      {v.nuocSanXuat && ` · ${v.nuocSanXuat}`}
                    </p>
                  </td>
                  <td className="min-w-44 max-w-60 px-3 py-3 text-slate-700">{v.phongTriBenh}</td>
                  <td className="min-w-32 px-3 py-3 text-slate-700">{v.doTuoiTiemChung ?? "—"}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                    {v.hamLuong ?? "—"}
                    <p className="text-xs tabular-nums text-slate-500">{v.soGiayPhep ?? "—"}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-900">{formatCurrency(v.giaBan)}</td>
                  <td
                    className={`px-3 py-3 text-right font-semibold tabular-nums ${v.soLuongTon > 0 ? "text-slate-900" : "text-rose-700"}`}
                  >
                    {formatNumber(v.soLuongTon)}
                  </td>
                  <td className="px-3 py-3">
                    <StockBadge vaccine={v} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href="/inventory" title="Xem tồn kho theo lô" className={iconButton}>
                        <Icon name="package" className="size-4.5" />
                        <span className="sr-only">Xem tồn kho theo lô</span>
                      </Link>
                      <Link
                        href={`/vaccines/${v.maVacXin}`}
                        target="_blank"
                        rel="noopener"
                        title="Xem trang thông tin dành cho khách hàng (tab mới)"
                        className={iconButton}
                      >
                        <Icon name="eye" className="size-4.5" />
                        <span className="sr-only">Xem trang thông tin dành cho khách hàng</span>
                      </Link>
                      {canEdit && (
                        <Link href={`/dashboard/vaccines/${v.maVacXin}/edit`} title="Sửa vắc xin" className={iconButton}>
                          <Icon name="pencil" className="size-4.5" />
                          <span className="sr-only">Sửa vắc xin</span>
                        </Link>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                          disabled={v.soLuongTon > 0}
                          title={v.soLuongTon > 0 ? "Vắc xin còn tồn kho, không thể xóa" : "Xóa vắc xin"}
                          onClick={() => {
                            setNotice(null);
                            setDeleteError(null);
                            setPendingDelete(v);
                          }}
                        >
                          <Icon name="trash" className="size-4.5" />
                          <span className="sr-only">Xóa vắc xin</span>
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
              <Icon name="vial" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không tìm thấy vắc xin</p>
            <p className="mt-1 text-sm text-slate-500">Thử từ khóa khác hoặc bỏ bớt bộ lọc.</p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa vắc xin?"
        confirmLabel="Xóa vắc xin"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          <strong>{pendingDelete?.tenVacXin}</strong> sẽ bị ẩn khỏi danh mục và trang thông tin cho khách hàng. Không xóa
          được vắc xin còn tồn kho hoặc còn lịch tiêm sắp diễn ra.
        </p>
      </ConfirmDialog>
    </div>
  );
}
