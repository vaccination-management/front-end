import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { VaccineForm } from "@/components/vaccines/vaccine-form";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Thêm vắc xin",
};

export default async function NewVaccinePage() {
  const account = await requireStaff();
  if (!["ADMIN", "NV_TAI_CHINH", "NV_KHO"].includes(account.tenVaiTro)) redirect("/dashboard/vaccines");
  const canImportStock = account.tenVaiTro === "ADMIN" || account.tenVaiTro === "NV_KHO";
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Thêm vắc xin"
        description="Thêm vắc xin vào danh mục. Tồn kho tăng khi nhập lô tại mục Kho & lô vắc xin."
        backHref="/dashboard/vaccines"
        backLabel="Quay lại danh mục vắc xin"
      />
      <VaccineForm vaccine={null} canImportStock={canImportStock} />
    </div>
  );
}
