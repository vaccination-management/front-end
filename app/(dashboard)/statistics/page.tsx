import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatisticsWorkspace } from "@/components/statistics/statistics-workspace";
import { mockStaffDetail } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Thống kê báo cáo",
};

const TAB_ROLES = {
  revenue: ["ADMIN", "NV_TAI_CHINH"],
  vaccinations: ["ADMIN", "NV_Y_TE", "NV_TAI_CHINH"],
  inventory: ["ADMIN", "NV_KHO", "NV_TAI_CHINH"],
} as const;

export default function StatisticsPage() {
  const role = mockStaffDetail.tenVaiTro;
  const tabs = (Object.keys(TAB_ROLES) as (keyof typeof TAB_ROLES)[]).filter((t) =>
    (TAB_ROLES[t] as readonly string[]).includes(role),
  );
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Thống kê báo cáo"
        description="Doanh thu, chi phí, tình hình tiêm chủng và tồn kho theo khoảng thời gian."
      />
      <StatisticsWorkspace tabs={tabs} />
    </div>
  );
}
