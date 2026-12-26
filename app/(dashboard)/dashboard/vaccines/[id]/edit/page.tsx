import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { VaccineForm } from "@/components/vaccines/vaccine-form";
import { getVaccine } from "@/lib/api/staff-inventory";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sửa vắc xin",
};

export default async function EditVaccinePage({ params }: PageProps<"/dashboard/vaccines/[id]/edit">) {
  const account = await requireStaff();
  if (!["ADMIN", "NV_TAI_CHINH", "NV_KHO"].includes(account.tenVaiTro)) redirect("/dashboard/vaccines");
  const { id } = await params;
  const vaccine = await getVaccine(id);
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
