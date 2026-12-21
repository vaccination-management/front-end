import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { PatientBanner } from "@/components/medical/patient-banner";
import { PrescriptionForm } from "@/components/medical/prescription-form";
import { findMedicalRecord, medicalRecordParams } from "@/lib/medical-lookup";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Kê đơn vắc xin",
};

export function generateStaticParams() {
  return medicalRecordParams();
}

export default async function PrescribePage({ params }: PageProps<"/medical-records/[id]/prescribe">) {
  const { id } = await params;
  const data = findMedicalRecord(id);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Kê đơn vắc xin"
        description="Chỉ định vắc xin cần tiêm và thời gian tiêm tiếp theo cho bệnh nhân."
        backHref={`/medical-records/${data.record.maHoSo}`}
        backLabel="Quay lại hồ sơ bệnh án"
      />
      <PatientBanner record={data.record} />
      <PrescriptionForm record={data.record} vaccines={mockVaccines} />
    </div>
  );
}
