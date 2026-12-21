import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { RecordEditForm } from "@/components/medical/record-edit-form";
import { findMedicalRecord, medicalRecordParams } from "@/lib/medical-lookup";

export const metadata: Metadata = {
  title: "Cập nhật hồ sơ bệnh án",
};

export function generateStaticParams() {
  return medicalRecordParams();
}

export default async function EditMedicalRecordPage({ params }: PageProps<"/medical-records/[id]/edit">) {
  const { id } = await params;
  const data = findMedicalRecord(id);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Cập nhật hồ sơ bệnh án"
        description={`${data.record.tenNguoiDung} · HS-${data.record.maHoSo}`}
        backHref={`/medical-records/${data.record.maHoSo}`}
        backLabel="Quay lại hồ sơ bệnh án"
      />
      <RecordEditForm record={data.record} patient={data.patient} />
    </div>
  );
}
