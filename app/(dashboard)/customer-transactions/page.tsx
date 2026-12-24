import type { Metadata } from "next";
import Link from "next/link";
import { TransactionList } from "@/components/customer-transactions/transaction-list";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { dateParam, getPage, idParam, pageInfo, param } from "@/lib/api/paging";
import { getVaccines } from "@/lib/api/staff-finance";
import type { GiaoDichKhachHangResponse } from "@/lib/customer-transactions";
import type { TransactionFilters } from "@/lib/list-filters";

export const metadata: Metadata = {
  title: "Giao dịch khách hàng",
};

export default async function CustomerTransactionsPage({ searchParams }: PageProps<"/customer-transactions">) {
  const params = await searchParams;
  const filters: TransactionFilters = {
    keyword: param(params, "keyword"),
    maVacXin: idParam(params, "maVacXin"),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const [page, vaccines] = await Promise.all([
    getPage<GiaoDichKhachHangResponse>("/customer-transactions", params, filters),
    getVaccines(),
  ]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Giao dịch khách hàng"
        description="Sổ thu tiền vắc xin của khách hàng tại quầy thu ngân, in biên lai cho từng hóa đơn."
        actions={
          <Link href="/customer-transactions/new" className={primaryLinkClass}>
            <Icon name="plus" className="size-4" />
            Thu tiền
          </Link>
        }
      />
      <TransactionList transactions={page.content} info={pageInfo(page, params)} filters={filters} vaccines={vaccines} />
    </div>
  );
}
