import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { SupplierForm } from "@/components/suppliers/supplier-form";
import { getSupplier } from "@/lib/api/staff-inventory";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sửa nhà cung cấp",
};

export default async function EditSupplierPage({ params }: PageProps<"/suppliers/[id]/edit">) {
  const account = await requireStaff();
  const { id } = await params;
  if (!["ADMIN", "NV_TAI_CHINH"].includes(account.tenVaiTro)) redirect(`/suppliers/${id}`);
  const supplier = await getSupplier(id);
  if (!supplier) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Sửa nhà cung cấp"
        description={supplier.tenNhaCungCap}
        backHref={`/suppliers/${supplier.maNhaCungCap}`}
        backLabel="Quay lại chi tiết nhà cung cấp"
      />
      <SupplierForm supplier={supplier} />
    </div>
  );
}
