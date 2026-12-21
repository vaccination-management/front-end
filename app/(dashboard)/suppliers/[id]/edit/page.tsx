import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { SupplierForm } from "@/components/suppliers/supplier-form";
import { mockSuppliers } from "@/lib/suppliers";

export const metadata: Metadata = {
  title: "Sửa nhà cung cấp",
};

export function generateStaticParams() {
  return mockSuppliers.map((s) => ({ id: String(s.maNhaCungCap) }));
}

export default async function EditSupplierPage({ params }: PageProps<"/suppliers/[id]/edit">) {
  const { id } = await params;
  const supplier = mockSuppliers.find((s) => String(s.maNhaCungCap) === id);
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
