import type { Metadata } from "next";
import Link from "next/link";
import { CustomerList } from "@/components/customers/customer-list";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { mockCustomers } from "@/lib/customers";
import { mockStaffDetail } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Khách hàng",
};

export default function CustomersPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Khách hàng"
        description="Tra cứu, thêm khách tại quầy, cập nhật thông tin và tạo tài khoản đăng nhập cho khách."
        actions={
          <Link href="/customers/new" className={primaryLinkClass}>
            <Icon name="plus" className="size-4" />
            Thêm khách hàng
          </Link>
        }
      />
      <CustomerList customers={mockCustomers} canDelete={mockStaffDetail.tenVaiTro === "ADMIN"} />
    </div>
  );
}
