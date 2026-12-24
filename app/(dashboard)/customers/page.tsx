import type { Metadata } from "next";
import Link from "next/link";
import { CustomerList } from "@/components/customers/customer-list";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { getCustomers } from "@/lib/api/staff-people";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Khách hàng",
};

export default async function CustomersPage() {
  const account = await requireStaff();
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
      <CustomerList customers={await getCustomers()} canDelete={account.tenVaiTro === "ADMIN"} />
    </div>
  );
}
