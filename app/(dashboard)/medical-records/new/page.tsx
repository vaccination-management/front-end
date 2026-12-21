import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { RecordCreateForm } from "@/components/medical/record-create-form";
import { mockMedicalRecords, mockPatients, mockPatientsWithoutRecord } from "@/lib/mock-medical";

export const metadata: Metadata = {
  title: "Lập hồ sơ bệnh án",
};

export default function NewMedicalRecordPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Lập hồ sơ bệnh án"
        description="Lập hồ sơ cho khách hàng chưa có hồ sơ để ghi nhận mũi tiêm và kê đơn vắc xin."
        backHref="/medical-records"
        backLabel="Quay lại danh sách hồ sơ"
      />
      <RecordCreateForm customers={[...mockPatientsWithoutRecord, ...mockPatients]} records={mockMedicalRecords} />
    </div>
  );
}
