import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { RecordSearch } from "@/components/medical/record-search";
import { mockMedicalRecords } from "@/lib/mock-medical";

export const metadata: Metadata = {
  title: "Hồ sơ bệnh án",
};

export default function MedicalRecordsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Hồ sơ bệnh án"
        description="Tra cứu hồ sơ theo ID bệnh nhân, xem lịch sử tiêm, cập nhật hồ sơ và kê đơn vắc xin."
      />
      <RecordSearch records={mockMedicalRecords} />
    </div>
  );
}
