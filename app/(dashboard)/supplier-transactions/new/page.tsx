import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { SupplierTransactionForm } from "@/components/supplier-transactions/supplier-transaction-form";
import { idParam } from "@/lib/api/paging";
import { getSuppliers, getVaccines } from "@/lib/api/staff-inventory";

export const metadata: Metadata = {
  title: "Thêm giao dịch nhà cung cấp",
};

export default async function NewSupplierTransactionPage({ searchParams }: PageProps<"/supplier-transactions/new">) {
  const supplierParam = idParam(await searchParams, "maNhaCungCap");
  const [suppliers, vaccines] = await Promise.all([getSuppliers(), getVaccines()]);
  const supplier = suppliers.find((s) => String(s.maNhaCungCap) === supplierParam) ?? null;
  const backHref = supplier ? `/suppliers/${supplier.maNhaCungCap}` : "/supplier-transactions";
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Thêm giao dịch nhà cung cấp"
        description={supplier ? `Hóa đơn mua vắc xin từ ${supplier.tenNhaCungCap}.` : "Ghi nhận hóa đơn mua vắc xin."}
        backHref={backHref}
        backLabel={supplier ? "Quay lại nhà cung cấp" : "Quay lại danh sách giao dịch"}
      />
      <SupplierTransactionForm
        transaction={null}
        suppliers={suppliers}
        vaccines={vaccines}
        defaultSupplierId={supplier?.maNhaCungCap ?? null}
        backHref={backHref}
      />
    </div>
  );
}
