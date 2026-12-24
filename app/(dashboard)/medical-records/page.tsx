import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { RecordSearch } from "@/components/medical/record-search";
import { getMedicalRecords } from "@/lib/api/staff-medical";

export const metadata: Metadata = {
  title: "Hồ sơ bệnh án",
};

export default async function MedicalRecordsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Hồ sơ bệnh án"
        description="Tra cứu hồ sơ theo ID bệnh nhân, xem lịch sử tiêm, cập nhật hồ sơ và kê đơn vắc xin."
        actions={
          <Link href="/medical-records/new" className={primaryLinkClass}>
            <Icon name="plus" className="size-4" />
            Lập hồ sơ
          </Link>
        }
      />
      <RecordSearch records={await getMedicalRecords()} />
    </div>
  );
}
