import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { EpidemicForm } from "@/components/epidemics/epidemic-form";
import { getEpidemic, getVaccines } from "@/lib/api/staff-care";

export const metadata: Metadata = {
  title: "Sửa thông tin dịch bệnh",
};

export default async function EditEpidemicPage({ params }: PageProps<"/epidemics/[id]/edit">) {
  const { id } = await params;
  const [epidemic, vaccines] = await Promise.all([getEpidemic(id), getVaccines()]);
  if (!epidemic) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Sửa thông tin dịch bệnh"
        description={`${epidemic.loaiBenhDich} · ${epidemic.diaChi}`}
        backHref={`/epidemics/${epidemic.maDichBenh}`}
        backLabel="Quay lại chi tiết dịch bệnh"
      />
      <EpidemicForm epidemic={epidemic} vaccines={vaccines} />
    </div>
  );
}
