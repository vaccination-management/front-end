import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { SupplierForm } from "@/components/suppliers/supplier-form";

export const metadata: Metadata = {
  title: "Thêm nhà cung cấp",
};

export default function NewSupplierPage() {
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
