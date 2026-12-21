import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { HistoryForm } from "@/components/medical/history-form";
import { PatientBanner } from "@/components/medical/patient-banner";
import { findMedicalRecord, medicalRecordParams } from "@/lib/medical-lookup";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Ghi nhận mũi tiêm",
};

export function generateStaticParams() {
  return medicalRecordParams();
}

export default async function NewHistoryPage({ params }: PageProps<"/medical-records/[id]/histories/new">) {
  const { id } = await params;
  const data = findMedicalRecord(id);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Ghi nhận mũi tiêm"
        description="Bổ sung mũi tiêm đã tiêm ở nơi khác hoặc nhập lại hồ sơ cũ."
        backHref={`/medical-records/${data.record.maHoSo}`}
        backLabel="Quay lại hồ sơ bệnh án"
      />
      <PatientBanner record={data.record} />
      <HistoryForm record={data.record} vaccines={mockVaccines} />
    </div>
  );
}
