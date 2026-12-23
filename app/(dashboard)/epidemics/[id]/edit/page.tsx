import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { EpidemicForm } from "@/components/epidemics/epidemic-form";
import { epidemicParams, findEpidemic } from "@/lib/epidemics";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Sửa thông tin dịch bệnh",
};

export function generateStaticParams() {
  return epidemicParams();
}

export default async function EditEpidemicPage({ params }: PageProps<"/epidemics/[id]/edit">) {
  const { id } = await params;
  const epidemic = findEpidemic(id);
  if (!epidemic) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Sửa thông tin dịch bệnh"
        description={`${epidemic.loaiBenhDich} · ${epidemic.diaChi}`}
        backHref={`/epidemics/${epidemic.maDichBenh}`}
        backLabel="Quay lại chi tiết dịch bệnh"
      />
      <EpidemicForm epidemic={epidemic} vaccines={mockVaccines} />
    </div>
  );
}
