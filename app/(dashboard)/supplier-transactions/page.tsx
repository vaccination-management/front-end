import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { SupplierTransactionList } from "@/components/supplier-transactions/supplier-transaction-list";
import { dateParam, getPage, idParam, pageInfo, param } from "@/lib/api/paging";
import { getSuppliers, getVaccines } from "@/lib/api/staff-inventory";
import type { SupplierTransactionFilters } from "@/lib/list-filters";
import type { GiaoDichNhaCungCapResponse } from "@/lib/suppliers";

export const metadata: Metadata = {
  title: "Giao dịch nhà cung cấp",
};

export default async function SupplierTransactionsPage({ searchParams }: PageProps<"/supplier-transactions">) {
  const params = await searchParams;
  const filters: SupplierTransactionFilters = {
    keyword: param(params, "keyword"),
    maNhaCungCap: idParam(params, "maNhaCungCap"),
    maVacXin: idParam(params, "maVacXin"),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const [page, suppliers, vaccines] = await Promise.all([
    getPage<GiaoDichNhaCungCapResponse>("/supplier-transactions", params, filters),
    getSuppliers(),
    getVaccines(),
  ]);
  const newHref = filters.maNhaCungCap
    ? `/supplier-transactions/new?maNhaCungCap=${filters.maNhaCungCap}`
    : "/supplier-transactions/new";
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Giao dịch nhà cung cấp"
        description="Hóa đơn mua vắc xin từ nhà cung cấp, tính vào chi phí trong thống kê báo cáo."
        actions={
          <Link href={newHref} className={primaryLinkClass}>
            <Icon name="plus" className="size-4" />
            Thêm giao dịch
          </Link>
        }
      />
      <SupplierTransactionList
        transactions={page.content}
        info={pageInfo(page, params)}
        filters={filters}
        suppliers={suppliers}
        vaccines={vaccines}
      />
    </div>
  );
}
