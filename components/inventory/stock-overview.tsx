"use client";

import { useCallback, useMemo, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess, RadioGroupField, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import { formatDate, formatNumber, LOT_STATUS } from "@/lib/format";
import { deleteLotAction } from "@/lib/api/staff-inventory-actions";
import type { KhoVacXinResponse, TinhTrangLoKho } from "@/lib/types";
import { useTodayIso } from "@/lib/use-today";
import { ExpiryText, LotStatusBadge } from "./stock-badges";

export const LOW_STOCK_THRESHOLD = 10;
export const EXPIRING_DAYS = 30;

type SearchField = "all" | "tenVacXin" | "loaiVacXin" | "nuocSanXuat" | "doTuoiTiemChung";

const searchFieldOptions: { value: SearchField; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "tenVacXin", label: "Tên vắc xin" },
  { value: "loaiVacXin", label: "Loại vắc xin" },
  { value: "nuocSanXuat", label: "Nơi sản xuất" },
  { value: "doTuoiTiemChung", label: "Độ tuổi tiêm chủng" },
];

interface Filters {
  keyword: string;
  searchField: SearchField;
  tinhTrang: TinhTrangLoKho | "";
}

const emptyFilters: Filters = { keyword: "", searchField: "all", tinhTrang: "" };

function matches(lot: KhoVacXinResponse, filters: Filters) {
  const keyword = filters.keyword.trim().toLowerCase();
  if (keyword) {
    const fields =
      filters.searchField === "all"
        ? [lot.tenVacXin, lot.loaiVacXin, lot.nuocSanXuat, lot.doTuoiTiemChung, lot.soLo]
        : [lot[filters.searchField]];
    if (!fields.some((v) => v?.toLowerCase().includes(keyword))) return false;
  }
  if (filters.tinhTrang && lot.tinhTrang !== filters.tinhTrang) return false;
  return true;
}

function SummaryTile({ icon, label, value, tone }: { icon: IconName; label: string; value: number; tone: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <div className={`flex size-10 items-center justify-center rounded-xl ${tone}`}>
        <Icon name={icon} className="size-5" />
      </div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-xl font-bold tabular-nums text-slate-900">{formatNumber(value)}</p>
      </div>
    </div>
  );
}

const iconButton =
  "inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

interface StockOverviewProps {
  lots: KhoVacXinResponse[];
  canEdit: boolean;
  canDelete: boolean;
  notice: string | null;
  onExport?: (maLoKho: number) => void;
  onEdit: (lot: KhoVacXinResponse) => void;
  onDeleted: (lot: KhoVacXinResponse) => void;
}

export function StockOverview({ lots, canEdit, canDelete, notice, onExport, onEdit, onDeleted }: StockOverviewProps) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [pendingDelete, setPendingDelete] = useState<KhoVacXinResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteLotAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error.message);
      return;
    }
    onDeleted(pendingDelete);
    setPendingDelete(null);
  }
  const expiringBefore = useTodayIso(EXPIRING_DAYS);
  const visible = useMemo(() => lots.filter((l) => matches(l, filters)), [lots, filters]);
  const usable = lots.filter((l) => l.tinhTrang === "CON_HANG");
  const totalDoses = usable.reduce((sum, l) => sum + l.soLuongTon, 0);
  const lowStock = usable.filter((l) => l.soLuongTon <= LOW_STOCK_THRESHOLD).length;
  const expiring = expiringBefore ? usable.filter((l) => l.hanSuDung <= expiringBefore).length : 0;
  const setFilter = <K extends keyof Filters>(field: K, value: Filters[K]) =>
    setFilters((prev) => ({ ...prev, [field]: value }));
  const isDefault = filters.keyword === "" && filters.searchField === "all" && filters.tinhTrang === "";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryTile icon="package" label="Lô đang có hàng" value={usable.length} tone="bg-teal-50 text-teal-700" />
        <SummaryTile icon="vial" label="Tổng liều sử dụng được" value={totalDoses} tone="bg-sky-50 text-sky-700" />
        <SummaryTile
          icon="alertTriangle"
          label={`Lô sắp hết hàng (≤ ${LOW_STOCK_THRESHOLD})`}
          value={lowStock}
          tone="bg-amber-50 text-amber-700"
        />
        <SummaryTile
          icon="clock"
          label={`Lô hết hạn trong ${EXPIRING_DAYS} ngày`}
          value={expiring}
          tone="bg-rose-50 text-rose-600"
        />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <TextField
            id="kho-tu-khoa"
            label="Nhập thông tin cần tìm"
            icon="search"
            placeholder="vd: Vaxigrip, Pháp, trẻ em, số lô..."
            value={filters.keyword}
            onChange={(e) => setFilter("keyword", e.target.value)}
          />
          <SelectField
            id="kho-tinh-trang"
            label="Tình trạng lô"
            placeholder="Tất cả tình trạng"
            options={(Object.keys(LOT_STATUS) as TinhTrangLoKho[]).map((s) => ({ value: s, label: LOT_STATUS[s].label }))}
            value={filters.tinhTrang}
            onChange={(e) => setFilter("tinhTrang", e.target.value as TinhTrangLoKho | "")}
          />
        </div>
        <div className="mt-2">
          <RadioGroupField
            id="kho-tim-theo"
            label="Tìm kiếm theo"
            options={searchFieldOptions}
            value={filters.searchField}
            onChange={(value) => setFilter("searchField", value)}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">{visible.length}</strong> lô vắc xin
          </p>
          <ResetFiltersButton onClick={() => setFilters(emptyFilters)} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 font-semibold">Số lô</th>
                <th className="px-3 py-3 font-semibold">Ngày nhận</th>
                <th className="px-3 py-3 font-semibold">Hạn sử dụng</th>
                <th className="px-3 py-3 font-semibold">Nước sản xuất</th>
                <th className="px-3 py-3 font-semibold">Độ tuổi tiêm chủng</th>
                <th className="px-3 py-3 text-right font-semibold">Tồn kho</th>
                <th className="px-3 py-3 font-semibold">Tình trạng</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((lot) => {
                const low = lot.tinhTrang === "CON_HANG" && lot.soLuongTon <= LOW_STOCK_THRESHOLD;
                return (
                  <tr key={lot.maLoKho} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{lot.tenVacXin}</p>
                      <p className="text-xs text-slate-500">{lot.loaiVacXin}</p>
                    </td>
                    <td className="px-3 py-3 font-medium tabular-nums text-slate-800">{lot.soLo}</td>
                    <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{formatDate(lot.ngayNhan)}</td>
                    <td className="px-3 py-3">
                      <ExpiryText hanSuDung={lot.hanSuDung} status={lot.tinhTrang} expiringBefore={expiringBefore} />
                    </td>
                    <td className="px-3 py-3 text-slate-700">{lot.nuocSanXuat ?? "—"}</td>
                    <td className="px-3 py-3 text-slate-700">{lot.doTuoiTiemChung ?? "—"}</td>
                    <td
                      className={`px-3 py-3 text-right font-semibold tabular-nums ${low ? "text-amber-700" : "text-slate-900"}`}
                    >
                      {formatNumber(lot.soLuongTon)}
                    </td>
                    <td className="px-3 py-3">
                      <LotStatusBadge status={lot.tinhTrang} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {onExport && (
                          <button
                            type="button"
                            onClick={() => onExport(lot.maLoKho)}
                            disabled={lot.tinhTrang !== "CON_HANG"}
                            className="mr-1 inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Xuất
                          </button>
                        )}
                        {canEdit && (
                          <button type="button" onClick={() => onEdit(lot)} className={iconButton} title="Sửa lô">
                            <Icon name="pencil" className="size-4" />
                            <span className="sr-only">Sửa lô</span>
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                            disabled={lot.soLuongTon > 0}
                            title={lot.soLuongTon > 0 ? "Chỉ xóa được lô đã hết hàng" : "Xóa lô"}
                            onClick={() => {
                              setDeleteError(null);
                              setPendingDelete(lot);
                            }}
                          >
                            <Icon name="trash" className="size-4" />
                            <span className="sr-only">Xóa lô</span>
                          </button>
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
              <Icon name="package" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không tìm thấy lô vắc xin</p>
            <p className="mt-1 text-sm text-slate-500">Thử thay đổi thông tin tìm kiếm hoặc tình trạng.</p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa lô vắc xin?"
        confirmLabel="Xóa lô"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Lô <strong>{pendingDelete?.soLo}</strong> của <strong>{pendingDelete?.tenVacXin}</strong> đã hết hàng và sẽ bị
          ẩn khỏi kho. Các phiếu nhập/xuất cũ của lô vẫn được giữ để tra cứu.
        </p>
      </ConfirmDialog>
    </div>
  );
}
