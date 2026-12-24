import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { ScheduleList } from "@/components/schedules/schedule-list";
import { dateParam, getPage, idParam, pageInfo, param } from "@/lib/api/paging";
import { getVaccines } from "@/lib/api/staff-schedules";
import type { ScheduleFilters } from "@/lib/list-filters";
import type { LichTiemChungResponse } from "@/lib/types";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Lịch tiêm chủng",
};

export default async function SchedulesPage({ searchParams }: PageProps<"/schedules">) {
  const account = await requireStaff();
  const canManage = account.tenVaiTro === "ADMIN";
  const params = await searchParams;
  const filters: ScheduleFilters = {
    keyword: param(params, "keyword"),
    maVacXin: idParam(params, "maVacXin"),
    diaDiem: param(params, "diaDiem"),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const [page, vaccines] = await Promise.all([
    getPage<LichTiemChungResponse>("/vaccination-schedules", params, filters),
    getVaccines(),
  ]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Lịch tiêm chủng"
        description="Lập lịch các buổi tiêm, theo dõi số chỗ đã đăng ký và danh sách khách hàng."
        actions={
          canManage && (
            <Link href="/schedules/new" className={primaryLinkClass}>
              <Icon name="plus" className="size-4" />
              Tạo lịch tiêm
            </Link>
          )
        }
      />
      <ScheduleList schedules={page.content} info={pageInfo(page, params)} filters={filters} vaccines={vaccines} canManage={canManage} />
    </div>
  );
}
