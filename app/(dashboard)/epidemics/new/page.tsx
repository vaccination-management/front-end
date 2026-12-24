import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { EpidemicForm } from "@/components/epidemics/epidemic-form";
import { getVaccines } from "@/lib/api/staff-care";

export const metadata: Metadata = {
  title: "Thêm thông tin dịch bệnh",
};

export default async function NewEpidemicPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Thêm thông tin dịch bệnh" backHref="/epidemics" backLabel="Quay lại danh sách dịch bệnh" />
      <EpidemicForm epidemic={null} vaccines={await getVaccines()} />
    </div>
  );
}
