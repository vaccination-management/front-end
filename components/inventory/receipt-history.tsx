"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import {
  compactFieldClass,
  FieldRow,
  ResetFiltersButton,
  SelectField,
  TextField,
} from "@/components/ui/form-field";
import { formatCurrency, formatDateTime, formatNumber, RECEIPT_TYPE } from "@/lib/format";
import type { LoaiPhieu, PhieuNhapXuatKhoResponse } from "@/lib/types";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";
import { ReceiptTypeBadge } from "./stock-badges";

const HISTORY_DAYS = 30;

interface Filters {
  loaiPhieu: LoaiPhieu | "";
  tuNgay: string;
  denNgay: string;
}

export function ReceiptHistory({ receipts }: { receipts: PhieuNhapXuatKhoResponse[] }) {
  const [filters, setFilters] = useState<Filters>({ loaiPhieu: "", tuNgay: "", denNgay: "" });
  const today = useTodayIso();
  // The history opens on the last 30 days (today included), so recent receipts show without changing dates.
  const monthAgo = useTodayIso(-(HISTORY_DAYS - 1));
  const setFilter = useCallback(
    <K extends keyof Filters>(field: K, value: Filters[K]) => setFilters((prev) => ({ ...prev, [field]: value })),
    [],
  );
  const applyFrom = useCallback((value: string) => setFilter("tuNgay", value), [setFilter]);
  const applyTo = useCallback((value: string) => setFilter("denNgay", value), [setFilter]);
  useDefaultToday(filters.tuNgay, applyFrom, "date", -(HISTORY_DAYS - 1));
  useDefaultToday(filters.denNgay, applyTo);

  const defaults: Filters = { loaiPhieu: "", tuNgay: monthAgo ?? "", denNgay: today ?? "" };
  const isDefault = (Object.keys(defaults) as (keyof Filters)[]).every((k) => filters[k] === defaults[k]);

  const visible = useMemo(
    () =>
      receipts.filter((r) => {
        const day = r.ngayThucHien.slice(0, 10);
        if (filters.loaiPhieu && r.loaiPhieu !== filters.loaiPhieu) return false;
        if (filters.tuNgay && day < filters.tuNgay) return false;
        if (filters.denNgay && day > filters.denNgay) return false;
        return true;
      }),
    [receipts, filters],
  );
  const imported = visible.filter((r) => r.loaiPhieu === "NHAP").reduce((s, r) => s + r.soLuong, 0);
  const exported = visible.filter((r) => r.loaiPhieu === "XUAT").reduce((s, r) => s + r.soLuong, 0);
  const importValue = visible.reduce((s, r) => s + (r.thanhTien ?? 0), 0);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:w-60">
            <SelectField
              id="phieu-loai"
              label="Loại phiếu"
              placeholder="Tất cả"
              options={(Object.keys(RECEIPT_TYPE) as LoaiPhieu[]).map((t) => ({ value: t, label: RECEIPT_TYPE[t].label }))}
              value={filters.loaiPhieu}
              onChange={(e) => setFilter("loaiPhieu", e.target.value as LoaiPhieu | "")}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="phieu-tu-ngay"
              label="Từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="phieu-den-ngay"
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
            <strong className="text-slate-900">{visible.length}</strong> phiếu · nhập{" "}
            <strong className="tabular-nums text-slate-900">{formatNumber(imported)}</strong> liều · xuất{" "}
            <strong className="tabular-nums text-slate-900">{formatNumber(exported)}</strong> liều · giá trị nhập{" "}
            <strong className="tabular-nums text-slate-900">{formatCurrency(importValue)}</strong>
          </p>
          <ResetFiltersButton onClick={() => setFilters(defaults)} disabled={isDefault} />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead>
              <tr className="whitespace-nowrap border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Mã phiếu</th>
                <th className="px-3 py-3 font-semibold">Loại</th>
                <th className="px-3 py-3 font-semibold">Thời gian</th>
                <th className="px-3 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 text-right font-semibold">Số lượng</th>
                <th className="px-3 py-3 text-right font-semibold">Đơn giá</th>
                <th className="px-3 py-3 text-right font-semibold">Thành tiền</th>
                <th className="px-3 py-3 text-right font-semibold">Tồn lô hiện tại</th>
                <th className="px-3 py-3 font-semibold">Người thực hiện</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((r) => (
                <tr key={r.maPhieuKho} className="transition hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3 font-medium tabular-nums">
                    <Link href={`/inventory/receipts/${r.maPhieuKho}`} className="text-slate-900 hover:text-teal-700">
                      PK-{r.maPhieuKho}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <ReceiptTypeBadge type={r.loaiPhieu} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{formatDateTime(r.ngayThucHien)}</td>
                  <td className="px-3 py-3">
                    <p className="font-medium text-slate-900">{r.tenVacXin}</p>
                    <p className="whitespace-nowrap text-xs text-slate-500">Lô {r.soLo}</p>
                  </td>
                  <td
                    className={`px-3 py-3 text-right font-semibold tabular-nums ${r.loaiPhieu === "NHAP" ? "text-teal-700" : "text-amber-700"}`}
                  >
                    {r.loaiPhieu === "NHAP" ? "+" : "−"}
                    {formatNumber(r.soLuong)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-700">
                    {r.donGiaNhap != null ? formatCurrency(r.donGiaNhap) : "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-900">
                    {r.thanhTien != null ? formatCurrency(r.thanhTien) : "—"}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatNumber(r.soLuongTonHienTai)}</td>
                  <td className="px-3 py-3 text-slate-700">{r.tenNhanVien ?? "—"}</td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/inventory/receipts/${r.maPhieuKho}`}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                      title="Xem và in phiếu"
                    >
                      <Icon name="eye" className="size-4" />
                      <span className="sr-only">Xem và in phiếu PK-{r.maPhieuKho}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="receipt" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có phiếu trong khoảng thời gian này</p>
            <p className="mt-1 text-sm text-slate-500">Mở rộng khoảng ngày để xem các phiếu trước đó.</p>
          </div>
        )}
      </section>

    </div>
  );
}
