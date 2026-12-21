import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/components/customers/customer-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { mockCustomers } from "@/lib/customers";

export const metadata: Metadata = {
  title: "Sửa khách hàng",
};

export function generateStaticParams() {
  return mockCustomers.map((c) => ({ id: String(c.maNguoiDung) }));
}

export default async function EditCustomerPage({ params }: PageProps<"/customers/[id]/edit">) {
  const { id } = await params;
  const customer = mockCustomers.find((c) => String(c.maNguoiDung) === id);
  if (!customer) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Sửa thông tin khách hàng"
        description={`${customer.hoTen} · KH-${customer.maNguoiDung}`}
        backHref={`/customers/${customer.maNguoiDung}`}
        backLabel="Quay lại chi tiết khách hàng"
      />
      <CustomerForm customer={customer} />
    </div>
  );
}
