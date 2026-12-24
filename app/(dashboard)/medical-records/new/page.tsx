import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { RecordCreateForm } from "@/components/medical/record-create-form";
import { getCustomers, getMedicalRecords } from "@/lib/api/staff-medical";

export const metadata: Metadata = {
  title: "Lập hồ sơ bệnh án",
};

export default async function NewMedicalRecordPage() {
  const [customers, records] = await Promise.all([getCustomers(), getMedicalRecords()]);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Lập hồ sơ bệnh án"
        description="Lập hồ sơ cho khách hàng chưa có hồ sơ để ghi nhận mũi tiêm và kê đơn vắc xin."
        backHref="/medical-records"
        backLabel="Quay lại danh sách hồ sơ"
      />
      <RecordCreateForm customers={customers} records={records} />
    </div>
  );
}
