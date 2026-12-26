import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { SupplierForm } from "@/components/suppliers/supplier-form";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Thêm nhà cung cấp",
};

export default async function NewSupplierPage() {
  const account = await requireStaff();
  if (!["ADMIN", "NV_TAI_CHINH"].includes(account.tenVaiTro)) redirect("/suppliers");
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Thêm nhà cung cấp"
        backHref="/suppliers"
        backLabel="Quay lại danh sách nhà cung cấp"
      />
      <SupplierForm supplier={null} />
    </div>
  );
}
