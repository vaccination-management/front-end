import type { Metadata } from "next";
import Link from "next/link";
import { CustomerList } from "@/components/customers/customer-list";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { getPage, pageInfo, param } from "@/lib/api/paging";
import { requireStaff } from "@/lib/auth/session";
import type { KeywordFilters } from "@/lib/list-filters";
import type { NguoiDungResponse } from "@/lib/types";

export const metadata: Metadata = {
  title: "Khách hàng",
};

export default async function CustomersPage({ searchParams }: PageProps<"/customers">) {
  const account = await requireStaff();
  const params = await searchParams;
  const filters: KeywordFilters = { keyword: param(params, "keyword") };
  const page = await getPage<NguoiDungResponse>("/users", params, filters);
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
      <CustomerList
        customers={page.content}
        info={pageInfo(page, params)}
        filters={filters}
        canDelete={account.tenVaiTro === "ADMIN"}
      />
    </div>
  );
}
