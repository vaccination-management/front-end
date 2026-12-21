import type { Metadata } from "next";
import { CustomerForm } from "@/components/customers/customer-form";
import { PageHeader } from "@/components/dashboard/page-header";

export const metadata: Metadata = {
  title: "Thêm khách hàng",
};

export default function NewCustomerPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Thêm khách hàng"
        description="Tạo khách hàng tại quầy, chưa kèm tài khoản đăng nhập."
        backHref="/customers"
        backLabel="Quay lại danh sách khách hàng"
      />
      <CustomerForm customer={null} />
    </div>
  );
}
