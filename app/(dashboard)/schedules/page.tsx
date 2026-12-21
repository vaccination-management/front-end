import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { ScheduleList } from "@/components/schedules/schedule-list";
import { mockSchedules, mockStaffDetail, mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Lịch tiêm chủng",
};

export default function SchedulesPage() {
  const canManage = mockStaffDetail.tenVaiTro === "ADMIN";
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
      <ScheduleList schedules={mockSchedules} vaccines={mockVaccines} canManage={canManage} />
    </div>
  );
}
