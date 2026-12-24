"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { StatCard } from "@/components/dashboard/widgets";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  ResetFiltersButton,
  SelectField,
  TextField,
} from "@/components/ui/form-field";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatNumber,
  REGISTRATION_STATUS,
} from "@/lib/format";
import {
  formatPeriod,
  PERIOD_LABELS,
  STATISTICS_MESSAGES,
  type KyThongKe,
  type ThongKeDoanhThuResponse,
  type ThongKeTiemChungResponse,
  type ThongKeTonKhoResponse,
} from "@/lib/statistics";
import { BarList, ColumnChart, formatAxisCount, formatAxisMoney, SERIES_COLORS } from "./charts";

export type Tab = "revenue" | "vaccinations" | "inventory";

const TAB_INFO: Record<Tab, { label: string; icon: IconName }> = {
  revenue: { label: "Doanh thu", icon: "wallet" },
  vaccinations: { label: "Tiêm chủng", icon: "syringe" },
  inventory: { label: "Tồn kho", icon: "package" },
};

export interface Filters {
  tuNgay: string;
  denNgay: string;
  nhomTheo: KyThongKe;
  nguongSapHet: string;
  soNgaySapHetHan: string;
}

const firstOfMonth = (iso: string) => `${iso.slice(0, 8)}01`;

export type StatisticsResult =
  | { kind: "revenue"; data: ThongKeDoanhThuResponse }
  | { kind: "vaccinations"; data: ThongKeTiemChungResponse }
  | { kind: "inventory"; data: ThongKeTonKhoResponse }
  | { kind: "error"; message: string };

function rangeLabel(tuNgay: string, denNgay: string) {
  return tuNgay === denNgay ? formatDate(tuNgay) : `${formatDate(tuNgay)} – ${formatDate(denNgay)}`;
}

function intInRange(value: string, min: number, max: number, minMessage: string, maxMessage: string) {
  if (!value.trim()) return { value: null, error: undefined };
  const n = Number(value);
  if (n < min) return { value: null, error: minMessage };
  if (n > max) return { value: null, error: maxMessage };
  return { value: n, error: undefined };
}

interface StatisticsWorkspaceProps {
  tabs: Tab[];
  tab: Tab;
  filters: Filters;
  result: StatisticsResult;
  today: string;
}

export function StatisticsWorkspace({ tabs, tab, filters: initial, result, today }: StatisticsWorkspaceProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [filters, setFilters] = useState<Filters>(initial);

  const lowStock = intInRange(filters.nguongSapHet, 1, 100_000, STATISTICS_MESSAGES.lowStockMin, STATISTICS_MESSAGES.lowStockMax);
  const expiryDays = intInRange(filters.soNgaySapHetHan, 1, 365, STATISTICS_MESSAGES.expiryDaysMin, STATISTICS_MESSAGES.expiryDaysMax);
  const defaults: Filters = {
    tuNgay: firstOfMonth(today),
    denNgay: today,
    nhomTheo: "NGAY",
    nguongSapHet: "10",
    soNgaySapHetHan: "30",
  };
  const isDefault = (Object.keys(defaults) as (keyof Filters)[]).every((k) => filters[k] === defaults[k]);

  function navigate(nextTab: Tab, next: Filters) {
    setFilters(next);
    const invalidThreshold =
      nextTab === "inventory" &&
      (intInRange(next.nguongSapHet, 1, 100_000, "", "").error || intInRange(next.soNgaySapHetHan, 1, 365, "", "").error);
    if (invalidThreshold || !next.tuNgay || !next.denNgay) return;
    const params = new URLSearchParams({ tab: nextTab, tuNgay: next.tuNgay, denNgay: next.denNgay });
    if (nextTab === "inventory") {
      if (next.nguongSapHet) params.set("nguongSapHet", next.nguongSapHet);
      if (next.soNgaySapHetHan) params.set("soNgaySapHetHan", next.soNgaySapHetHan);
    } else {
      params.set("nhomTheo", next.nhomTheo);
    }
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  const setFilter = <K extends keyof Filters>(field: K, value: Filters[K]) => navigate(tab, { ...filters, [field]: value });

  const periodCount = result.kind === "revenue" || result.kind === "vaccinations" ? result.data.theoKy.length : null;

  return (
    <div className="space-y-6">
      {tabs.length > 1 && (
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist">
          {tabs.map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => navigate(t, filters)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  active ? "bg-teal-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon name={TAB_INFO[t].icon} className="size-4" />
                {TAB_INFO[t].label}
              </button>
            );
          })}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className={compactFieldClass}>
            <TextField
              id="tk-tu-ngay"
              label={tab === "inventory" ? "Nhập/xuất từ ngày" : "Từ ngày"}
              type="date"
              fieldWidth="full"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="tk-den-ngay"
              label="Đến ngày"
              type="date"
              fieldWidth="full"
              min={filters.tuNgay || undefined}
              max={today}
              value={filters.denNgay}
              onChange={(e) => setFilter("denNgay", e.target.value)}
            />
          </div>
          {tab !== "inventory" ? (
            <div className="w-full sm:w-44">
              <SelectField
                id="tk-nhom-theo"
                label="Nhóm theo"
                options={(Object.keys(PERIOD_LABELS) as KyThongKe[]).map((k) => ({ value: k, label: PERIOD_LABELS[k] }))}
                value={filters.nhomTheo}
                onChange={(e) => setFilter("nhomTheo", e.target.value as KyThongKe)}
              />
            </div>
          ) : (
            <>
              <div className={compactFieldClass}>
                <TextField
                  id="tk-nguong"
                  label="Ngưỡng sắp hết hàng"
                  digitsOnly
                  fieldWidth="full"
                  maxLength={6}
                  value={filters.nguongSapHet}
                  onChange={(e) => setFilter("nguongSapHet", e.target.value)}
                  error={lowStock.error}
                  hint="Liều còn lại trong lô"
                />
              </div>
              <div className={compactFieldClass}>
                <TextField
                  id="tk-so-ngay"
                  label="Sắp hết hạn trong"
                  digitsOnly
                  fieldWidth="full"
                  maxLength={3}
                  value={filters.soNgaySapHetHan}
                  onChange={(e) => setFilter("soNgaySapHetHan", e.target.value)}
                  error={expiryDays.error}
                  hint="Số ngày, tối đa 365"
                />
              </div>
            </>
          )}
        </FieldRow>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="flex items-center gap-2 text-slate-600">
            {pending && <Icon name="loader" className="size-4 animate-spin text-teal-700" />}
            {result.kind === "error" ? (
              "Không tải được số liệu"
            ) : (
              <>
                Số liệu từ <strong className="text-slate-900">{rangeLabel(result.data.tuNgay, result.data.denNgay)}</strong>
                {periodCount != null && ` · ${periodCount} kỳ`}
              </>
            )}
          </p>
          <ResetFiltersButton onClick={() => navigate(tab, defaults)} disabled={isDefault} />
        </div>
      </section>

      <div className={pending ? "opacity-60 transition-opacity" : "transition-opacity"}>
        {result.kind === "error" ? (
          <FormAlert message={result.message} />
        ) : result.kind === "revenue" ? (
          <RevenuePanel data={result.data} />
        ) : result.kind === "vaccinations" ? (
          <VaccinationPanel data={result.data} />
        ) : (
          <InventoryPanel data={result.data} />
        )}
      </div>
    </div>
  );
}

function RevenuePanel({ data }: { data: ThongKeDoanhThuResponse }) {
  const groups = data.theoKy.map((k) => ({
    key: k.ky,
    label: formatPeriod(k.ky, data.nhomTheo),
    shortLabel: formatPeriod(k.ky, data.nhomTheo, true),
  }));
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="wallet" label="Doanh thu" value={formatCompactCurrency(data.tongDoanhThu)} hint="Giao dịch khách hàng" tone="teal" />
        <StatCard icon="truck" label="Chi phí nhập hàng" value={formatCompactCurrency(data.tongChiPhi)} hint="Giao dịch nhà cung cấp" tone="amber" />
        <StatCard
          icon="activity"
          label="Chênh lệch"
          value={`${data.chenhLech < 0 ? "−" : ""}${formatCompactCurrency(Math.abs(data.chenhLech))}`}
          hint={data.chenhLech >= 0 ? "Doanh thu lớn hơn chi phí" : "Chi phí lớn hơn doanh thu"}
          tone={data.chenhLech >= 0 ? "emerald" : "amber"}
        />
        <StatCard icon="receipt" label="Số giao dịch" value={formatNumber(data.soGiaoDich)} hint="Hóa đơn thu tiền" tone="sky" />
      </div>

      <Card title="Doanh thu và chi phí theo kỳ" description={`Nhóm theo ${PERIOD_LABELS[data.nhomTheo].toLowerCase()}`}>
        <ColumnChart
          caption="Doanh thu và chi phí theo kỳ"
          groups={groups}
          series={[
            { name: "Doanh thu", color: SERIES_COLORS.primary, values: data.theoKy.map((k) => k.doanhThu) },
            { name: "Chi phí nhập hàng", color: SERIES_COLORS.secondary, values: data.theoKy.map((k) => k.chiPhi) },
          ]}
          formatValue={formatCurrency}
          formatAxis={formatAxisMoney}
        />
      </Card>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card title="Doanh thu theo vắc xin" className="xl:col-span-2">
          <BarList
            items={data.theoVacXin.map((v) => ({
              key: v.maVacXin,
              label: v.tenVacXin,
              value: v.doanhThu,
              detail: `${formatNumber(v.soLuong)} liều`,
            }))}
            formatValue={formatCompactCurrency}
          />
        </Card>
        <Card title="Chi tiết theo kỳ" className="xl:col-span-3">
          <div className="max-h-96 overflow-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="sticky top-0 bg-slate-50">
                <tr className="text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-2.5 font-semibold">Kỳ</th>
                  <th className="whitespace-nowrap px-3 py-2.5 text-right font-semibold">Doanh thu</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Chi phí</th>
                  <th className="whitespace-nowrap px-5 py-2.5 text-right font-semibold">Chênh lệch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...data.theoKy].reverse().map((k) => (
                  <tr key={k.ky}>
                    <td className="whitespace-nowrap px-5 py-2 tabular-nums text-slate-700">
                      {formatPeriod(k.ky, data.nhomTheo)}
                      <span className="ml-1.5 text-xs text-slate-400">{formatNumber(k.soGiaoDich)} GD</span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-900">{formatCurrency(k.doanhThu)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-700">{formatCurrency(k.chiPhi)}</td>
                    <td
                      className={`whitespace-nowrap px-5 py-2 text-right font-medium tabular-nums ${k.chenhLech < 0 ? "text-rose-700" : "text-slate-900"}`}
                    >
                      {formatCurrency(k.chenhLech)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

function VaccinationPanel({ data }: { data: ThongKeTiemChungResponse }) {
  const groups = data.theoKy.map((k) => ({
    key: k.ky,
    label: formatPeriod(k.ky, data.nhomTheo),
    shortLabel: formatPeriod(k.ky, data.nhomTheo, true),
  }));
  const totalRegistrations = data.dangKyTheoTrangThai.reduce((s, d) => s + d.soLuong, 0);
  const done = data.dangKyTheoTrangThai.find((d) => d.trangThai === "DA_TIEM")?.soLuong ?? 0;
  const rate = totalRegistrations ? Math.round((done / totalRegistrations) * 100) : 0;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="syringe" label="Tổng mũi tiêm" value={formatNumber(data.tongMuiTiem)} hint="Mũi tiêm tại trung tâm" tone="teal" />
        <StatCard icon="users" label="Người được tiêm" value={formatNumber(data.soNguoiDuocTiem)} hint="Khách hàng khác nhau" tone="sky" />
        <StatCard icon="checkCircle" label="Tỷ lệ hoàn thành" value={`${rate}%`} hint="Đăng ký đã tiêm / tổng đăng ký" tone="emerald" />
        <StatCard icon="messageHeart" label="Phản hồi sau tiêm" value={formatNumber(data.soPhanHoiSauTiem)} hint="Khách báo phản ứng" tone="amber" />
      </div>

      <Card title="Số mũi tiêm theo kỳ" description={`Nhóm theo ${PERIOD_LABELS[data.nhomTheo].toLowerCase()}`}>
        <ColumnChart
          caption="Số mũi tiêm theo kỳ"
          groups={groups}
          series={[{ name: "Số mũi tiêm", color: SERIES_COLORS.primary, values: data.theoKy.map((k) => k.soMuiTiem) }]}
          formatValue={(v) => `${formatNumber(v)} mũi`}
          formatAxis={formatAxisCount}
          integer
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Mũi tiêm theo vắc xin">
          <BarList
            items={data.theoVacXin.map((v) => ({ key: v.maVacXin, label: v.tenVacXin, value: v.soMuiTiem }))}
            formatValue={(v) => `${formatNumber(v)} mũi`}
          />
        </Card>
        <Card title="Đăng ký theo trạng thái" description={`${formatNumber(totalRegistrations)} lượt đăng ký trong kỳ`}>
          <BarList
            items={data.dangKyTheoTrangThai.map((d) => ({
              key: d.trangThai,
              label: REGISTRATION_STATUS[d.trangThai].label,
              value: d.soLuong,
              detail: totalRegistrations ? `${Math.round((d.soLuong / totalRegistrations) * 100)}%` : undefined,
            }))}
            formatValue={formatNumber}
          />
        </Card>
      </div>
    </div>
  );
}

function InventoryPanel({ data }: { data: ThongKeTonKhoResponse }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="package" label="Tồn khả dụng" value={formatNumber(data.tongTonKhaDung)} hint={`${formatNumber(data.tongTonHetHan)} liều đã hết hạn`} tone="teal" />
        <StatCard icon="plus" label="Nhập trong kỳ" value={formatNumber(data.tongNhap)} hint="Liều nhập kho" tone="sky" />
        <StatCard icon="truck" label="Xuất trong kỳ" value={formatNumber(data.tongXuat)} hint="Liều xuất kho, kể cả tiêm" tone="emerald" />
        <StatCard icon="alertTriangle" label="Vắc xin hết hàng" value={formatNumber(data.soVacXinHetHang)} hint="Không còn lô khả dụng" tone="amber" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { count: data.soLoSapHetHang, label: `lô sắp hết hàng`, detail: `còn từ 1 đến ${formatNumber(data.nguongSapHet)} liều` },
          { count: data.soLoSapHetHan, label: `lô sắp hết hạn`, detail: `hết hạn trong ${data.soNgaySapHetHan} ngày tới` },
        ].map((a) => (
          <div
            key={a.label}
            className={`flex items-center justify-between gap-3 rounded-2xl border px-5 py-4 ${
              a.count > 0 ? "border-amber-200 bg-amber-50" : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex size-10 items-center justify-center rounded-xl ${
                  a.count > 0 ? "bg-white text-amber-600" : "bg-slate-100 text-slate-400"
                }`}
              >
                <Icon name={a.count > 0 ? "alertTriangle" : "checkCircle"} className="size-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  <span className="tabular-nums">{a.count}</span> {a.label}
                </p>
                <p className="text-sm text-slate-600">{a.detail}</p>
              </div>
            </div>
            <Link href="/inventory" className="shrink-0 text-sm font-medium text-teal-700 hover:text-teal-800">
              Xem kho
            </Link>
          </div>
        ))}
      </div>

      <Card title="Tồn kho theo vắc xin" description="Khả dụng = lô chưa hết hạn của vắc xin đang kinh doanh">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 text-right font-semibold">Tồn khả dụng</th>
                <th className="px-3 py-3 text-right font-semibold">Hết hạn</th>
                <th className="px-3 py-3 text-right font-semibold">Số lô</th>
                <th className="px-3 py-3 font-semibold">HSD gần nhất</th>
                <th className="px-3 py-3 text-right font-semibold">Nhập</th>
                <th className="px-3 py-3 text-right font-semibold">Xuất</th>
                <th className="px-5 py-3 font-semibold">Tình trạng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.vacXin.map((v) => (
                <tr key={v.maVacXin} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-medium text-slate-900">{v.tenVacXin}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">{formatNumber(v.tonKhaDung)}</td>
                  <td className={`px-3 py-3 text-right tabular-nums ${v.tonHetHan > 0 ? "text-rose-700" : "text-slate-500"}`}>
                    {formatNumber(v.tonHetHan)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">{v.soLoKhaDung}</td>
                  <td className="px-3 py-3 tabular-nums text-slate-700">{formatDate(v.hanSuDungGanNhat)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatNumber(v.soLuongNhap)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatNumber(v.soLuongXuat)}</td>
                  <td className="px-5 py-3">
                    {v.tinhTrang === "CON_HANG" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                        <Icon name="checkCircle" className="size-3.5" />
                        Còn hàng
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
                        <Icon name="alertCircle" className="size-3.5" />
                        Hết hàng
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
