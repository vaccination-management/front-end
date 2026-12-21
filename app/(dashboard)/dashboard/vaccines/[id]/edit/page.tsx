import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { VaccineForm } from "@/components/vaccines/vaccine-form";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Sửa vắc xin",
};

export function generateStaticParams() {
  return mockVaccines.map((v) => ({ id: String(v.maVacXin) }));
}

export default async function EditVaccinePage({ params }: PageProps<"/dashboard/vaccines/[id]/edit">) {
  const { id } = await params;
  const vaccine = mockVaccines.find((v) => String(v.maVacXin) === id);
  if (!vaccine) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Sửa vắc xin"
        description={`${vaccine.tenVacXin} · VX-${vaccine.maVacXin}`}
        backHref="/dashboard/vaccines"
        backLabel="Quay lại danh mục vắc xin"
      />
      <VaccineForm vaccine={vaccine} />
    </div>
  );
}
