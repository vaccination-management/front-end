import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/components/customers/customer-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { getCustomer } from "@/lib/api/staff-people";

export const metadata: Metadata = {
  title: "Sửa khách hàng",
};

export default async function EditCustomerPage({ params }: PageProps<"/customers/[id]/edit">) {
  const { id } = await params;
  const customer = await getCustomer(id);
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
