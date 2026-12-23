import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { EpidemicList } from "@/components/epidemics/epidemic-list";
import { Icon } from "@/components/icon";
import { mockEpidemicRecords } from "@/lib/epidemics";
import { mockVaccines } from "@/lib/mock-data";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Thông tin dịch bệnh",
};

export default async function EpidemicsPage() {
  const account = await requireStaff();
  const canManage = ["ADMIN", "NV_Y_TE"].includes(account.tenVaiTro);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Thông tin dịch bệnh"
        description="Tình hình dịch bệnh theo khu vực và vắc xin phòng bệnh tại trung tâm, hiển thị công khai trên trang chủ."
        actions={
          canManage && (
            <Link href="/epidemics/new" className={primaryLinkClass}>
              <Icon name="plus" className="size-4" />
              Thêm thông tin dịch bệnh
            </Link>
          )
        }
      />
      <EpidemicList epidemics={mockEpidemicRecords} vaccines={mockVaccines} canManage={canManage} />
    </div>
  );
}
