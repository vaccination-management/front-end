import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { HistoryForm } from "@/components/medical/history-form";
import { PatientBanner } from "@/components/medical/patient-banner";
import { findHistory, historyParams } from "@/lib/medical-lookup";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Sửa lịch sử tiêm",
};

export function generateStaticParams() {
  return historyParams();
}

export default async function EditHistoryPage({ params }: PageProps<"/medical-records/[id]/histories/[historyId]/edit">) {
  const { id, historyId } = await params;
  const data = findHistory(id, historyId);
  if (!data) notFound();
  const isPrescription = data.history.loaiBanGhi === "KE_DON";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title={isPrescription ? "Sửa đơn kê vắc xin" : "Sửa mũi tiêm"}
        description={`${data.history.tenVacXin} · bản ghi #${data.history.maChiTiet}`}
        backHref={`/medical-records/${data.record.maHoSo}`}
        backLabel="Quay lại hồ sơ bệnh án"
      />
      <PatientBanner record={data.record} />
      <HistoryForm record={data.record} vaccines={mockVaccines} history={data.history} />
    </div>
  );
}
