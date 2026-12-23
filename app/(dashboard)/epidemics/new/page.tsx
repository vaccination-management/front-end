import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { EpidemicForm } from "@/components/epidemics/epidemic-form";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Thêm thông tin dịch bệnh",
};

export default function NewEpidemicPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Thêm thông tin dịch bệnh" backHref="/epidemics" backLabel="Quay lại danh sách dịch bệnh" />
      <EpidemicForm epidemic={null} vaccines={mockVaccines} />
    </div>
  );
}
