import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  StatisticsWorkspace,
  type Filters,
  type StatisticsResult,
  type Tab,
} from "@/components/statistics/statistics-workspace";
import { getStatistics, localToday } from "@/lib/api/staff-finance";
import { requireStaff } from "@/lib/auth/session";
import type { KyThongKe, ThongKeDoanhThuResponse, ThongKeTiemChungResponse, ThongKeTonKhoResponse } from "@/lib/statistics";

export const metadata: Metadata = {
  title: "Thống kê báo cáo",
};

const TAB_ROLES: Record<Tab, readonly string[]> = {
  revenue: ["ADMIN", "NV_TAI_CHINH"],
  vaccinations: ["ADMIN", "NV_Y_TE", "NV_TAI_CHINH"],
  inventory: ["ADMIN", "NV_KHO", "NV_TAI_CHINH"],
};

const PERIODS: KyThongKe[] = ["NGAY", "THANG", "NAM"];
const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isDigits = (value: unknown): value is string => typeof value === "string" && /^\d{1,6}$/.test(value);

async function loadResult(tab: Tab, filters: Filters): Promise<StatisticsResult> {
  const range = { tuNgay: filters.tuNgay || undefined, denNgay: filters.denNgay || undefined };
  if (tab === "inventory") {
    const result = await getStatistics<ThongKeTonKhoResponse>("inventory", {
      ...range,
      nguongSapHet: filters.nguongSapHet || undefined,
      soNgaySapHetHan: filters.soNgaySapHetHan || undefined,
    });
    return result.ok ? { kind: "inventory", data: result.data } : { kind: "error", message: result.error.message };
  }
  if (tab === "revenue") {
    const result = await getStatistics<ThongKeDoanhThuResponse>("revenue", { ...range, nhomTheo: filters.nhomTheo });
    return result.ok ? { kind: "revenue", data: result.data } : { kind: "error", message: result.error.message };
  }
  const result = await getStatistics<ThongKeTiemChungResponse>("vaccinations", { ...range, nhomTheo: filters.nhomTheo });
  return result.ok ? { kind: "vaccinations", data: result.data } : { kind: "error", message: result.error.message };
}

export default async function StatisticsPage({ searchParams }: PageProps<"/statistics">) {
  const account = await requireStaff();
  const tabs = (Object.keys(TAB_ROLES) as Tab[]).filter((t) => TAB_ROLES[t].includes(account.tenVaiTro));
  const params = await searchParams;
  const tab = tabs.find((t) => t === params.tab) ?? tabs[0];
  const filters: Filters = {
    tuNgay: isDate(params.tuNgay) ? params.tuNgay : "",
    denNgay: isDate(params.denNgay) ? params.denNgay : "",
    nhomTheo: PERIODS.find((p) => p === params.nhomTheo) ?? "NGAY",
    nguongSapHet: isDigits(params.nguongSapHet) ? params.nguongSapHet : "10",
    soNgaySapHetHan: isDigits(params.soNgaySapHetHan) ? params.soNgaySapHetHan : "30",
  };
  const [result, today] = await Promise.all([loadResult(tab, filters), localToday()]);
  if (result.kind !== "error") {
    filters.tuNgay ||= result.data.tuNgay;
    filters.denNgay ||= result.data.denNgay;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Thống kê báo cáo"
        description="Doanh thu, chi phí, tình hình tiêm chủng và tồn kho theo khoảng thời gian."
      />
      <StatisticsWorkspace tabs={tabs} tab={tab} filters={filters} result={result} today={today} />
    </div>
  );
}
