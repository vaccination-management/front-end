import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { ScheduleList } from "@/components/schedules/schedule-list";
import { getSchedules, getVaccines } from "@/lib/api/staff-schedules";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Lịch tiêm chủng",
};

export default async function SchedulesPage() {
  const account = await requireStaff();
  const canManage = account.tenVaiTro === "ADMIN";
  const [schedules, vaccines] = await Promise.all([getSchedules(), getVaccines()]);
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
      <ScheduleList schedules={schedules} vaccines={vaccines} canManage={canManage} />
    </div>
  );
}
